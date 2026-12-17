import { shallowRef } from 'vue'
import { Camera } from './camera'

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
  }
  polygon3d: Layer
  polyline: Layer
  marker: Layer
  camera: Pick<Camera, 'set'> & {
    lookAt(x: number, y: number, z: number, distance: number, pitch: number, yaw: number, time: number): Promise<unknown>
  }
}
export const divisionApi = shallowRef<DivisionApi>()
