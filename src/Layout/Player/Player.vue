<!-- 加载视频流组件 -->
<template>
  <div id="player"></div>
  <div v-if="error" class="player-error" role="alert">{{ error }}</div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const error = ref('')
let player: { destroy(): void } | undefined

onMounted(() => {
  if (typeof DigitalTwinPlayer !== 'function' || typeof HostConfig === 'undefined' || !HostConfig?.Player) {
    error.value = '飞渡 SDK 或连接配置缺失，请检查 public/aircity'
    return
  }

  try {
    player = new DigitalTwinPlayer(HostConfig.Player, {
      domId: 'player',
      useHttps: HostConfig.UseHttps,
      apiOptions: {
        onReady: () => { error.value = '' }
      },
      events: {
        onConnClose: () => { error.value = '飞渡连接已断开，请检查云渲染服务' }
      }
    })
  } catch {
    error.value = '飞渡播放器初始化失败，请检查 SDK 版本和连接配置'
  }
})

onBeforeUnmount(() => {
  player?.destroy()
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
