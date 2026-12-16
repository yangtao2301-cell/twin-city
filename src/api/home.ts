import axios from 'axios'
// 获取行政区市界
export const getAdministrativeDivisionCity = () => {
  return axios.get(`${window.origin}/data/4549苏州市界.geojson`)
}
// 获取行政区县界
export const getAdministrativeDivisionCounty = () => {
  return axios.get(`${window.origin}/data/4549苏州县界.geojson`)
}
// 获取行政区县界
export const getAdministrativeDivisionCountyLabel = () => {
  return axios.get(`${window.origin}/data/4549苏州县界_名称标注.geojson`)
}

// 获取经济态势格网
export const getEconomicsGrid = () => {
  return axios.get(`${window.origin}/data/经济态势.geojson`)
}

// 获取古镇数据
export const getAncienLayer = () => {
  return axios.get(`${window.origin}/data/4549苏州古镇.geojson`)
}

// 获取地铁数据
export const getMetroPoint = () => {
  return axios.get(`${window.origin}/data/苏州地铁站点.geojson`)
}
export const getMetroLine = () => {
  return axios.get(`${window.origin}/data/苏州地铁.geojson`)
}

// 低空经济数据

// 禁飞区
export const getForbidFlyRegion = () => {
  return axios.get(`${window.origin}/data/禁飞区.geojson`)
}
// 120m禁飞区
export const getLimitFlyRegion = () => {
  return axios.get(`${window.origin}/data/120m限飞区.geojson`)
}
// 申请飞行范围
export const getApplyCoverage = () => {
  return axios.get(`${window.origin}/data/申请飞行区域.geojson`)
}
// 无人机平台
export const getPlatformData = () => {
  return axios.get(`${window.origin}/data/苏州无人机平台.geojson`)
}
