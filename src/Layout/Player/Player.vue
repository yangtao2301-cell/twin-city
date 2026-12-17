<!-- 加载视频流组件 -->
<template>
  <div id="player"></div>
  <div v-if="error" class="player-error" role="alert">{{ error }}</div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { mainUISettings, MainUISettings } from './mainUI'
import { camera, tourFinished, Camera } from './camera'
import { panorama, Panorama } from './panorama'
import { divisionApi, DivisionApi } from './division'

const error = ref('')
let player: { destroy(): void; getAPI(): DivisionApi & { camera: Camera; panorama: Panorama; settings: MainUISettings } } | undefined

onMounted(() => {
  if (typeof DigitalTwinPlayer !== 'function' || typeof HostConfig === 'undefined' || !HostConfig?.Player) {
    error.value = '飞渡 SDK 或连接配置缺失，请检查 public/aircity'
    return
  }

  try {
    player = new DigitalTwinPlayer(HostConfig.Player, {
      domId: 'player',
      pid: 3,
      iid: '1794638192577',
      useHttps: HostConfig.UseHttps,
      apiOptions: {
        onReady: () => {
          error.value = ''
          const api = player?.getAPI()
          mainUISettings.value = api?.settings
          divisionApi.value = api
          panorama.value = api?.panorama
          camera.value = api?.camera
        },
        onEvent: (event: { eventtype: string }) => {
          if (event.eventtype === 'CameraTourFinished') tourFinished.value++
        }
      },
      events: {
        onConnClose: () => {
          mainUISettings.value = undefined
          divisionApi.value = undefined
          panorama.value = undefined
          camera.value = undefined
          error.value = '飞渡连接已断开，请检查云渲染服务'
        }
      }
    })
  } catch {
    error.value = '飞渡播放器初始化失败，请检查 SDK 版本和连接配置'
  }
})

onBeforeUnmount(() => {
  mainUISettings.value = undefined
  divisionApi.value = undefined
  panorama.value = undefined
  camera.value = undefined
  player?.destroy()
  player = undefined
})
</script>

<style lang="scss" scoped>
.player-error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  background: #000b;
  padding: 12px;
  z-index: 2;
}

#player {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  z-index: 1;
  border: none;
  background: #000;
}
</style>
