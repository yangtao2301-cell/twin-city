import { shallowRef } from 'vue'
import { ElMessage } from 'element-plus'
import { getAdministrativeDivisionCity, getAdministrativeDivisionCounty, getAdministrativeDivisionCountyLabel } from '@/api/home'
import { Camera, cityOverviewView, request } from './camera'

type Point = [number, number]
type Area = { geometry: { coordinates: Point[][][] } }
type Label = { properties: { Name: string }; geometry: { coordinates: Point } }
type Item = { id: string } & Record<string, unknown>
interface Layer {
  add(items: Item[]): Promise<unknown>
  delete(ids: string[]): Promise<unknown>
}
export interface DivisionApi {
  weather: {
    getParams(): Promise<{
      darkMode: number
      lowCloudCoverage: number; lowCloudDensity: number; lowCloudHeight: number
      lowCloudWindSpeed: number; lowCloudWindDirection: number
      highCloudLayerCoverage: number; highCloudWindSpeed: number; highCloudWindDirection: number
      cirrusCloudDensity: number; cirrostratusCloudDensity: number; cirrocumulusCloudDensity: number
    }>
    setDarkMode(enabled: boolean): Promise<unknown>
    setLowCloud(coverage: number, density: number, height: number, speed: number, direction: number): Promise<unknown>
    setHighCloud(coverage: number, speed: number, direction: number, cirrus: number, stratus: number, cumulus: number): Promise<unknown>
  }
  polygon: Layer & {
    update(items: Item[]): Promise<unknown>
    hide(ids: string[]): Promise<unknown>
    show(ids: string[]): Promise<unknown>
  }
  polygon3d: Layer
  polyline: Layer
  marker: Layer
  camera: Pick<Camera, 'set'> & {
    lookAt(x: number, y: number, z: number, distance: number, pitch: number, yaw: number, time: number): Promise<unknown>
  }
}
export const divisionApi = shallowRef<DivisionApi>()

const top = 10000
const range = [0, 1000000]
const white = [1, 1, 1, 1]
const material = {
  material: '/JC_CustomAssets/PolygonLibrary/Exhibition/平面混合_2',
  scalarParameters: Object.entries({
    亮条U速度: 0.1, 亮条V速度: 0.1, 亮条UV: 0.25, 亮条亮度: 10,
    亮条旋转: 0.33, 亮度: 2, UV缩放: 0.001, 不透明度: 0.01
  }).map(([name, value]) => ({ name, value })),
  vectorParameters: [{ name: '颜色', value: [19 / 255, 204 / 255, 1] }]
}

function atHeight(ring: Point[], z: number) {
  return ring.map(([x, y]) => [x, y, z])
}

function outlines(areas: Area[], prefix: string, thickness: number) {
  return areas.flatMap(area => area.geometry.coordinates.flat()).map((ring, i) => ({
    id: 'division-' + prefix + i, coordinateType: 0, coordinates: atHeight(ring, top + 3),
    color: white, thickness, shape: 0, style: 4, intensity: 1, range, depthTest: false
  }))
}

async function loadLayers() {
  const [city, counties, points] = await Promise.all([
    getAdministrativeDivisionCity(), getAdministrativeDivisionCounty(), getAdministrativeDivisionCountyLabel()
  ])
  // 市界只有一个闭合外环。面由引擎闭合，线保留最后一个点。
  const cities: Area[] = city.data.features
  const ring = cities[0].geometry.coordinates[0][0].slice(0, -1)
  const roof = {
    coordinateType: 0, range, style: 0, intensity: 1, frameThickness: 0, frameColor: white,
    color: [5 / 255, 50 / 255, 74 / 255, 0.6], depthTest: true
  }
  const labels: Label[] = points.data.features
  return {
    polygon3d: [{
      id: 'division-wall', coordinates: atHeight(ring, 0), coordinateType: 0, height: top,
      generateTop: false, generateSide: true, generateBottom: false,
      style: 1, tillingY: 5, color: [0, 0.7, 1, 0.85], intensity: 1
    }],
    polygon: [{ ...roof, id: 'division-base', coordinates: atHeight(ring, top), priority: 1 }],
    flow: [{ ...roof, ...material, id: 'division-flow', coordinates: atHeight(ring, top + 2), priority: 2 }],
    polyline: [...outlines(cities, 'city', 300), ...outlines(counties.data.features, 'county', 190)],
    marker: labels.map(({ properties, geometry }, i) => ({
      id: 'division-label' + i, coordinateType: 0, coordinate: [...geometry.coordinates, top + 4],
      text: properties.Name, fontSize: 18, fontColor: white, textBackgroundColor: [0, 0, 0, 0],
      imagePath: '', imageSize: [0, 0], range, textRange: range, rangeRatio: 1, showLine: false,
      occlusionCull: false, autoHideText: false, fixedSize: true
    }))
  }
}

export function useDivision() {
  let cancelled = false
  let session: DivisionApi | undefined
  let restoreClouds: (() => Promise<void>) | undefined
  let pending: Promise<void> = Promise.resolve()
  const ids = new Map<Layer, string[]>()

  async function hideClouds(api: DivisionApi) {
    const weather = api.weather
    const p = await request(weather.getParams())
    const low = [p.lowCloudCoverage, p.lowCloudDensity, p.lowCloudHeight,
      p.lowCloudWindSpeed, p.lowCloudWindDirection] as const
    const high = [p.highCloudLayerCoverage, p.highCloudWindSpeed, p.highCloudWindDirection,
      p.cirrusCloudDensity, p.cirrostratusCloudDensity, p.cirrocumulusCloudDensity] as const
    if (![...low, ...high].every(Number.isFinite)) throw new Error('无法读取云层参数')
    if (cancelled || api !== divisionApi.value) return
    // 在修改前保存两层云的参数，部分设置失败时也能还原。
    restoreClouds = async () => {
      await Promise.all([request(weather.setLowCloud(...low)), request(weather.setHighCloud(...high))])
    }
    await request(weather.setLowCloud(0, 0, low[2], low[3], low[4]))
    if (!cancelled && api === divisionApi.value) {
      await request(weather.setHighCloud(0, high[1], high[2], 0, 0, 0))
    }
  }

  async function clear() {
    try {
      if (session && session === divisionApi.value) {
        await Promise.all(Array.from(ids, async ([layer, keys]) => {
          await request(layer.delete(keys))
          ids.delete(layer)
        }))
      }
    } finally {
      if (session && session === divisionApi.value) await restoreClouds?.()
      restoreClouds = undefined
    }
    ids.clear()
    session = undefined
  }

  async function draw() {
    const api = divisionApi.value
    if (!api) throw new Error('DTS unavailable')
    const data = await loadLayers()
    if (cancelled || api !== divisionApi.value) return
    session = api
    // 只删除本功能提交的对象，保留场景中已有的图层。
    async function add(layer: Layer, items: Item[]) {
      const keys = items.map(item => item.id)
      ids.set(layer, [...(ids.get(layer) || []), ...keys])
      try {
        await request(layer.add(items))
      } catch (error) {
        // 页面刷新后渲染实例可能保留同名对象，只清理当前批次并重试一次。
        const code = (error as { code?: number }).code
        if ((code !== 1 && code !== 6) || cancelled || api !== divisionApi.value) throw error
        await request(layer.delete(keys))
        if (!cancelled && api === divisionApi.value) await request(layer.add(items))
      }
    }
    try {
      await hideClouds(api)
    } catch (error) {
      console.warn('行政区划隐藏云层失败', error)
    }
    if (cancelled || api !== divisionApi.value) return
    // camera.set 的第六项是飞行秒数，采集视角的 Roll 约为 0。
    await request(api.camera.set(...cityOverviewView))
    for (const key of ['polygon3d', 'polygon', 'polyline', 'marker'] as const) {
      if (cancelled || api !== divisionApi.value) return
      await add(api[key], data[key])
    }
    if (cancelled || api !== divisionApi.value) return
    try {
      await add(api.polygon, data.flow)
    } catch (error) {
      console.warn(error)
      ElMessage.warning('动态顶面加载失败，请检查 DTS 材质包')
    }
  }

  async function exit() {
    cancelled = true
    pending = pending.catch(() => {}).then(clear)
    try {
      await pending
    } catch (error) {
      console.error(error)
      ElMessage.error('行政区划清理失败，请检查飞渡连接')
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
      ElMessage.error('行政区划加载失败，请检查区划数据和飞渡连接')
      return false
    }
  }

  return { enter, exit }
}
