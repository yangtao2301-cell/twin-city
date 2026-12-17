import { ref, shallowRef } from 'vue'

export interface Tour {
  id: number
  name: string
  uuid?: string
  image?: string
}

interface Response {
  result?: number
}

export interface Camera {
  get(): Promise<{ x: number; y: number; z: number; pitch: number; yaw: number }>
  set(x: number, y: number, z: number, pitch: number, yaw: number, flyTime: number): Promise<Response>
  getAnimationList(): Promise<Tour[] | (Response & Record<string, unknown>)>
  getAnimationImage(name: string): Promise<Response & { image: string }>
  playAnimation(id: number, mask: number): Promise<Response>
  pauseAnimation(): Promise<Response>
  resumeAnimation(): Promise<Response>
  stopAnimation(): Promise<Response>
}

// SDK 实例不能被 Vue 深度代理。
export const camera = shallowRef<Camera>()
export const cityOverviewView = [561692.49834, 3467469.826875, 124019.97, -85.982376, -139.579971, 1.2] as const
export const tourFinished = ref(0)

export async function request<T>(command: Promise<T>): Promise<T> {
  let timer: number | undefined
  try {
    const response = await Promise.race([
      command,
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error('DTS timeout')), 10000)
      })
    ])
    const result = (response as Response)?.result
    if (typeof result === 'number' && result !== 0) throw Object.assign(new Error('DTS error ' + result), { code: result })
    return response
  } finally {
    window.clearTimeout(timer)
  }
}
