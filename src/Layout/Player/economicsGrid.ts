import { ElMessage } from 'element-plus'
import { getEconomicsGrid } from '@/api/home'
import { camera, request } from './camera'
import { divisionApi } from './division'

type Grid = {
  properties: { id: number; Height: number; Color: string }
  geometry: { coordinates: [number, number][][][] }
}

const batchSize = 250
const assetView = [623575.639473, 3386685.062344, 48790.72, -23.090252, -127.000175, 0] as const

// 沿用数据的十档分级，夜景下低值用青绿，高值用黄、橙、红。
const palette: Record<string, string> = {
  '#ffedab': '#438988',
  '#ebf7ad': '#329f9f',
  '#96d265': '#41bca5',
  '#c4e687': '#87cc80',
  '#58b453': '#ccd953',
  '#1a9641': '#ffe02e',
  '#fec981': '#ffb824',
  '#f99d59': '#ff8424',
  '#e85b3b': '#ff4929',
  '#d7191c': '#ef1626'
}

function gridColor(source: string) {
  const hex = palette[source.toLowerCase()] ?? source
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(0.5)
}

const baseZ = 500
// DTS polygon 按 XY 投影剖分，竖直面投影为线会消失。仅将侧面底边偏移 20 厘米。
const wallOffset = 0.2

function buildGridItems({ properties, geometry }: Grid) {
  return geometry.coordinates.flatMap(([ring], part) => {
    const points = ring.slice(0, -1)
    const top = baseZ + Math.max(1, properties.Height)
    const roof = points.map(([x, y]) => [x, y, top])
    const color = gridColor(properties.Color)
    const faces = [roof]
    // 零高度单元仅显示顶面。
    if (properties.Height > 0) {
      points.forEach(([x, y], i) => {
        const j = (i + 1) % points.length
        const [nextX, nextY] = points[j]
        const dx = nextX - x
        const dy = nextY - y
        const length = Math.hypot(dx, dy)
        if (!length) return
        const ox = dy / length * wallOffset
        const oy = -dx / length * wallOffset
        faces.push([roof[i], roof[j], [nextX + ox, nextY + oy, baseZ], [x + ox, y + oy, baseZ]])
      })
    }
    return faces.map((coordinates, index) => ({
      id: `economics-face-${properties.id}-${part}-${index}`,
      coordinateType: 0,
      coordinates,
      color,
      style: 0, // PolygonStyle.SingleColor
      intensity: 1,
      depthTest: true,
      range: [0, 1000000],
      frameColor: color,
      frameThickness: 0,
      priority: 1
    }))
  })
}

type Faces = ReturnType<typeof buildGridItems>

// 从原始坐标计算每一帧，侧面底边不动，顶边与顶面始终同高。
function growthFrame(faces: Faces, progress: number) {
  return faces.map(({ id, coordinates }) => ({
    id,
    coordinates: coordinates.map(([x, y, z]) => [
      x, y, z === baseZ ? baseZ : baseZ + 1 + (z - baseZ - 1) * progress
    ])
  }))
}

export function useEconomicsGrid() {
  let animation = Promise.resolve()
  let cancelled = false
  let pending = Promise.resolve()
  let cleanup: (() => Promise<void>) | undefined

  async function clear() {
    await animation
    await cleanup?.()
    cleanup = undefined
  }

  async function draw() {
    const api = divisionApi.value
    const cam = camera.value
    if (!api || !cam) throw new Error('DTS unavailable')
    const features: Grid[] = (await getEconomicsGrid()).data.features
    const grids = features.map(feature => ({
      faces: buildGridItems(feature),
      height: Math.max(0, feature.properties.Height - 1),
      // 错开低矮格网的更新，避免同一帧集中提交大量相同高度的面。
      phase: (feature.properties.id * 73 % 101) / 100,
      last: 0
    }))
    const items = grids.flatMap(({ faces }) => {
      const initial = growthFrame(faces, 0)
      return faces.map((face, i) => ({ ...face, ...initial[i] }))
    })
    if (!items.length) throw new Error('经济态势格网为空')
    if (cancelled || api !== divisionApi.value) return
    const [{ x, y, z, pitch, yaw }, weather] = await Promise.all([
      request(cam.get()), request(api.weather.getParams())
    ])
    const low = [weather.lowCloudCoverage, weather.lowCloudDensity, weather.lowCloudHeight,
      weather.lowCloudWindSpeed, weather.lowCloudWindDirection] as const
    const high = [weather.highCloudLayerCoverage, weather.highCloudWindSpeed, weather.highCloudWindDirection,
      weather.cirrusCloudDensity, weather.cirrostratusCloudDensity, weather.cirrocumulusCloudDensity] as const
    if (![weather.darkMode, ...low, ...high].every(Number.isFinite)) throw new Error('无法读取场景天气')
    if (cancelled || api !== divisionApi.value) return
    const ids: string[] = []
    let visible = false
    cleanup = async () => {
      if (api !== divisionApi.value) return
      try {
        if (visible) {
          // 先整体隐藏，分批删除期间不露出残缺的格网。
          await request(api.polygon.hide(ids)).catch(error => console.warn(error))
          visible = false
        }
        while (ids.length && api === divisionApi.value) {
          await request(api.polygon.delete(ids.slice(0, batchSize)))
          ids.splice(0, batchSize)
        }
      } finally {
        if (api === divisionApi.value) {
          await request(api.weather.setDarkMode(Boolean(weather.darkMode)))
          await request(api.weather.setLowCloud(...low))
          await request(api.weather.setHighCloud(...high))
          if (cam === camera.value) await request(cam.set(x, y, z, pitch, yaw, 0))
        }
      }
    }
    await request(api.weather.setDarkMode(true))
    await request(api.weather.setLowCloud(0, 0, low[2], low[3], low[4]))
    await request(api.weather.setHighCloud(0, high[1], high[2], 0, 0, 0))
    if (cancelled || api !== divisionApi.value) return
    await request(api.camera.set(...assetView))
    // 所有初始面在同一个渲染指令中提交，避免逐片显示。
    ids.push(...items.map(item => item.id))
    try {
      await request(api.polygon.add(items))
    } catch (error) {
      // 刷新后实例可能保留同名对象，只清理本功能的对象并重试一次。
      const code = (error as { code?: number }).code
      if ((code !== 1 && code !== 6) || cancelled || api !== divisionApi.value) throw error
      await request(api.polygon.delete(ids))
      if (cancelled || api !== divisionApi.value) return
      await request(api.polygon.add(items))
    }
    visible = true
    if (cancelled || api !== divisionApi.value) return
    const polygon = api.polygon
    const active = () => !cancelled && api === divisionApi.value
    async function grow() {
      const start = performance.now()
      const times: number[] = []
      const moving = grids.filter(grid => grid.height > 0)
      while (active()) {
        const now = performance.now()
        const t = Math.min(1, (now - start) / 2000)
        const progress = 1 - (1 - t) ** 3
        // 全市视角按高度差降频，同一格网的所有面始终同步。
        const changed: ReturnType<typeof growthFrame> = []
        for (const grid of moving) {
          const { height, phase, last, faces } = grid
          if (last === 1) continue
          // 先保证快速上升的高柱连续更新，低矮格网在缓动后半段分散到位。
          const threshold = 180 + 120 * phase
          const finish = height <= threshold
            ? t >= 0.35 + 0.55 * phase
            : t === 1 || (1 - progress) * height <= threshold / 2
          if (!finish && (progress - last) * height < threshold) continue
          grid.last = finish ? 1 : progress
          changed.push(...growthFrame(faces, grid.last))
        }
        if (changed.length) {
          await request(polygon.update(changed))
          times.push(performance.now() - now)
        }
        if (t === 1) break
        await new Promise(resolve => setTimeout(resolve, Math.max(0, 33 - (performance.now() - now))))
      }
      if (process.env.NODE_ENV === 'development' && times.length) console.info('[gridGrowth]', JSON.stringify({
        complete: active(), faces: items.length, updates: times.length,
        elapsedMs: Math.round(performance.now() - start),
        meanMs: Math.round(times.reduce((sum, ms) => sum + ms, 0) / times.length),
        maxMs: Math.round(Math.max(...times))
      }))
    }
    // 不阻塞按钮切换，退出时等待正在发送的更新结束再删除。
    animation = grow().catch(async error => {
      console.error(error)
      // 更新异常时分批补齐最终坐标，不让格网停在错误高度。
      try {
        const final = grids.flatMap(grid => growthFrame(grid.faces, 1))
        for (let i = 0; i < final.length && active(); i += batchSize) {
          await request(polygon.update(final.slice(i, i + batchSize)))
        }
      } catch (retryError) {
        console.error(retryError)
        if (active()) ElMessage.error('格网高度更新失败，请重新进入经济态势')
      }
    })
  }

  async function exit() {
    cancelled = true
    pending = pending.catch(() => {}).then(clear)
    try {
      await pending
    } catch (error) {
      console.error(error)
      ElMessage.error('格网清理失败，请检查飞渡连接')
      return false
    }
  }

  async function enter() {
    cancelled = false
    pending = pending.catch(() => {}).then(clear).then(draw)
    try {
      await pending
    } catch (error) {
      console.error(error)
      await exit()
      ElMessage.error('经济态势加载失败，请检查数据和飞渡连接')
      return false
    }
  }

  return { enter, exit }
}
