<template>
  <Player />

  <transition appear name="custom-classes-transition" enter-active-class="animate__animated  animate__fadeInDown" leave-active-class="animate__animated  animate__fadeOutUp">
    <Header :dts-visible="dtsVisible" @toggle-ui="toggleUI" />
  </transition>

  <div v-show="!dtsVisible">
    <transition appear name="custom-classes-transition" enter-active-class="animate__animated   animate__fadeInUp" leave-active-class="animate__animated  animate__fadeOutDown">
      <RouterNav />
    </transition>

    <div class="wrap">
      <router-view></router-view>
    </div>
  </div>
</template>
<script lang="ts" setup>
import Player from '@/Layout/Player/Player.vue'
import Header from '@/Layout/Header/Header.vue'
import RouterNav from '@/Layout/RouterNav/RouterNav.vue'
import { useMainUI } from '@/Layout/Player/mainUI'

const { dtsVisible, toggleUI } = useMainUI()

defineProps({
  msg: {
    type: String,
    required: false
  }
})
</script>
<style lang="scss" scoped>
.back {
  position: fixed;
  @include Top(20);
  @include Right(220);
  z-index: 102;
}
</style>
