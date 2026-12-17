import { shallowRef } from 'vue'
import { camera, request } from './camera'

const point = {
  id: 'city-gate-of-the-orient',
  // 苏州地铁站点.geojson 中东方之门站的 EPSG:4549 坐标，暂用作航拍点的水平位置。
  coordinate: [564313.985, 3466654.668, 150],
  coordinateType: 0,
  onTerrain: false,
  offset: [0, 0, 0],
  yaw: 0
}

export interface Panorama {
  add(data: typeof point & { imagePath: string }): Promise<unknown>
  enter(id: string): Promise<unknown>
  exit(): Promise<unknown>
  delete(id: string): Promise<unknown>
}

export const panorama = shallowRef<Panorama>()

export function useCityPanorama() {
  let session: Panorama | undefined
  let pending: Promise<void> = Promise.resolve()
  let cancelled = false

  async function close() {
    const api = session
    if (!api || panorama.value !== api) return
    await request(api.exit())
    try {
      await request(api.delete(point.id))
    } finally {
      session = undefined
    }
  }

  function enter() {
    cancelled = false
    pending = pending.then(async () => {
      const api = panorama.value
      if (!api || !camera.value) throw new Error('DTS unavailable')
      const imagePath = new URL(process.env.BASE_URL + 'panorama/gate-of-the-orient.jpg', location.origin).href
      await request(api.add({ ...point, imagePath }))
      session = api
      if (!cancelled && api === panorama.value) await request(api.enter(point.id))
    })
    return pending
  }

  function exit() {
    cancelled = true
    pending = pending.catch(() => {}).then(close)
    return pending
  }

  return { enter, exit }
}
