/*
 * @Author: zhoujieyu zhoujieyu_web@163.com
 * @Date: 2024-10-08 09:24:20
 * @LastEditors: zhoujieyu zhoujieyu_web@163.com
 * @LastEditTime: 2024-10-11 16:13:13
 * @FilePath: \Code\src\router\modules\home.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { RouteRecordRaw } from 'vue-router'

export const HomeItem: Array<RouteRecordRaw> = [
  {
    name: 'IntelligentSecurity',
    path: 'IntelligentSecurity',
    component: () => import('@/Views/home/IntelligentSecurity/index.vue')
  },
  {
    name: 'CityTraffic',
    path: 'CityTraffic',
    component: () => import('@/Views/home/CityTraffic/index.vue')
  },
  {
    name: 'EquipmentManagement',
    path: 'EquipmentManagement',
    component: () => import('@/Views/home/EquipmentManagement/index.vue')
  },
  {
    name: 'LowEconomy',
    path: 'LowEconomy',
    component: () => import('@/Views/home/LowEconomy/index.vue')
  }
]
