import { ref, shallowRef, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { request } from './camera'

export interface MainUISettings {
  showMainUI?(): Promise<unknown>
  hideMainUI?(): Promise<unknown>
  setMainUIVisibility(visible: boolean): Promise<unknown>
}

export const mainUISettings = shallowRef<MainUISettings>()

export function useMainUI() {
  const dtsVisible = ref(false)
  let pending = false
  let session = 0

  async function switchUI(visible: boolean) {
    const settings = mainUISettings.value
    if (!settings || pending) return
    const current = session
    pending = true
    try {
      // 项目自带的 ac.min.js 仅支持 setMainUIVisibility。
      const method = visible ? settings.showMainUI : settings.hideMainUI
      await request(method ? method.call(settings) : settings.setMainUIVisibility(visible))
      if (current === session) dtsVisible.value = visible
    } catch {
      if (current === session) ElMessage.error('DTS 界面切换失败，请重试')
    } finally {
      if (current === session) pending = false
    }
  }

  watch(mainUISettings, settings => {
    session++
    pending = false
    dtsVisible.value = false
    if (settings) void switchUI(false)
  }, { immediate: true, flush: 'sync' })

  function toggleUI() {
    if (!mainUISettings.value) return ElMessage.warning('DTS 尚未连接，请稍后重试')
    return switchUI(!dtsVisible.value)
  }

  return { dtsVisible, toggleUI }
}
