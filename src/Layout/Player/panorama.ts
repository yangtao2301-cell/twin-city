import { shallowRef } from 'vue'
import { Camera, camera, request } from './camera'

const point = {
  id: 'city-gate-of-the-orient',
  // 在飞渡工程中从金鸡湖一侧按楼顶和双塔外沿标定的近似机位（EPSG:4549）。
  coordinate: [564519, 3466576, 214],
  coordinateType: 0,
  onTerrain: false,
  offset: [0, 0, 0],
  yaw: -45.5
}

// 贴图正面 -143.8° 加上方向校正 -45.5°，等价于工程中的 170.7°。
const initialView = { pitch: 1.4, yaw: 170.7 }
const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms))

async function flyTo(cam: Camera, target: number[], pitch: number, yaw: number) {
  const [x, y, z] = target
  await request(cam.set(x, y, z, pitch, yaw, 2.5))
  // set 回执只表示指令已接收，按相机实际位置和角度判断到达。
  const deadline = Date.now() + 9000
  while (camera.value === cam && Date.now() < deadline) {
    await wait(120)
    if (camera.value !== cam) return
    const pose = await request(cam.get())
    const distance = Math.hypot(pose.x - x, pose.y - y, pose.z - z)
    const headingError = Math.abs(((pose.yaw - yaw + 540) % 360) - 180)
    if (distance < 0.5 && Math.abs(pose.pitch - pitch) < 0.2 && headingError < 0.2) return
  }
  if (camera.value === cam) throw new Error('飞渡相机未到达目标视角')
}

export interface Panorama {
  add(data: typeof point & { imagePath: string }): Promise<unknown>
  update(data: typeof point & { imagePath: string }): Promise<unknown>
  enter(id: string): Promise<unknown>
  exit(): Promise<unknown>
  delete(id: string): Promise<unknown>
}

export const panorama = shallowRef<Panorama>()
const activeKey = 'twin-city:active-panorama'

export function useCityPanorama() {
  let session: Panorama | undefined
  let restore: (() => Promise<unknown>) | undefined
  let pending: Promise<void> = Promise.resolve()
  let cancelled = false

  async function close(switchToDivision: boolean) {
    const api = panorama.value
    if (!api) return
    // 点位存在不代表正在浏览全景。刷新后只恢复本标签页进入过的全景。
    const active = sessionStorage.getItem(activeKey) === point.id
    if (session !== api && !active) return
    if (active) {
      // 全景和模型共用世界朝向，原生退出会保留用户最后的环视角度。
      await request(api.exit())
      if (panorama.value !== api) return
      sessionStorage.removeItem(activeKey)
    }
    const resetCamera = session === api ? restore : undefined
    session = undefined
    restore = undefined
    try {
      await request(api.delete(point.id))
    } catch (error) {
      // 已经退出。残留点位会在下次进入时更新。
      if ((error as { code?: number }).code !== 3) console.warn('清理全景点失败', error)
    }
    if (!switchToDivision && resetCamera && panorama.value === api) {
      try {
        if (active) await wait(500)
        if (panorama.value === api) await resetCamera()
      } catch (error) {
        console.warn('恢复全景前的相机视角失败', error)
      }
    }
  }

  function enter() {
    cancelled = false
    pending = pending.catch(() => {}).then(async () => {
      const api = panorama.value
      const cam = camera.value
      if (!api || !cam) throw new Error('DTS unavailable')
      const { x, y, z, pitch, yaw } = await request(cam.get())
      if (cancelled || api !== panorama.value) return
      const imagePath = HostConfig.Path + '/assets/image/city-gate-of-the-orient.jpg'
      const data = { ...point, imagePath }
      try {
        await request(api.add(data))
      } catch (error) {
        // 浏览器刷新后，渲染实例可能仍保留上一次创建的点位。
        if ((error as { code?: number })?.code !== 6) throw error
        await request(api.update(data))
      }
      session = api
      if (!cancelled && api === panorama.value) {
        restore = () => flyTo(cam, [x, y, z], pitch, yaw)
        await flyTo(cam, point.coordinate, initialView.pitch, initialView.yaw)
        // 给视频流留出显示三维正面的时间，再由全景继承相机姿态。
        await wait(350)
        if (cancelled || api !== panorama.value || cam !== camera.value) return
        await request(api.enter(point.id))
        sessionStorage.setItem(activeKey, point.id)
      }
    })
    return pending
  }

  function exit(switchToDivision = false) {
    cancelled = true
    pending = pending.catch(() => {}).then(() => close(switchToDivision))
    return pending
  }

  return { enter, exit }
}
