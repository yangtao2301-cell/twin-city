<!-- header -->
<template>
  <div>
    <div class="header" v-show="!dtsVisible">
      <div class="logo">
        <div class="title">孪创启航营【孪创城市】</div>
      </div>

      <div class="tool">
        <div @click="UIClick">
          <el-tooltip class="box-item" effect="dark" content="切换到 DTS 主界面" placement="bottom">
            <Icon :color="dtsVisible ? '#7afafe' : '#fff'" :font-size="26" icon="mianban" />
          </el-tooltip>
        </div>
        <div @click="vtpkClick">
          <el-tooltip popper-class="tip-popper" class="box-item" effect="dark" content="地图标注" placement="bottom">
            <Icon :color="vtpkShow ? '#7afafe' : '#fff'" :font-size="25" icon="tool-bar-ememap" />
          </el-tooltip>
        </div>
        <div @click="WeatherClick">
          <el-tooltip class="box-item" effect="dark" content="气象" placement="bottom">
            <Icon :color="WeatherShow ? '#7afafe' : '#fff'" :font-size="30" icon="qixiangjiance" />
          </el-tooltip>
        </div>
      </div>
      <div class="time">
        <span>
          {{ time }}
        </span>
      </div>
    </div>

    <transition appear name="custom-classes-transition" enter-active-class="animate__animated  animate__fadeInDown" leave-active-class="animate__animated  animate__fadeOutUp">
      <div class="back" @click="UIClick" v-if="dtsVisible">
        <el-tooltip class="box-item" effect="dark" content="返回业务界面" placement="bottom">
          <Icon :color="dtsVisible ? '#7afafe' : '#fff'" :font-size="40" icon="back" />
        </el-tooltip>
      </div>
    </transition>

    <Weather v-if="WeatherShow" v-show="!dtsVisible" />
  </div>
</template>

<script lang="ts" setup>
import Dayjs from 'dayjs'
import { onMounted, onUnmounted, ref } from 'vue'

import Icon from '@/components/Icon/index.vue'
import Weather from './Weather/Weather.vue'

defineProps<{ dtsVisible: boolean }>()
const emit = defineEmits<{ (event: 'toggle-ui'): void }>()
const vtpkShow = ref(false)
const WeatherShow = ref(false)

// UI显示-点击事件
const UIClick = () => {
  emit('toggle-ui')
}
// vtpk显示-点击事件
const vtpkClick = async () => {
  vtpkShow.value = !vtpkShow.value
}
// 天气显示-点击事件
const WeatherClick = () => {
  WeatherShow.value = !WeatherShow.value
}

// 获取当前时间
const date: any = ref('')
const time: any = ref('')
const get_Date_Time = () => {
  let date_time = Dayjs().format('YYYY-MM-DD/HH:mm:ss').split('/')
  date.value = date_time[0]
  time.value = date_time[1]
}

let timer = ref()
onMounted(async () => {
  get_Date_Time()

  timer.value = setInterval(() => {
    get_Date_Time()
  }, 1000)
})
onUnmounted(() => {
  clearInterval(timer.value)
})
</script>
<style lang="scss" scoped>
.header {
  position: relative;
  @include Top(10);

  display: flex;
  /* align-items: center; */
  width: 100%;
  @include hHeight(60);
  /* justify-content: center; */
  top: 0;
  @include FontSize(20);
  z-index: 10;
  background: url('~@/assets/images/基础/top_middle_bg.png') no-repeat;
  background-size: 100% 100%;
  .info {
    @include FontSize(14);

    // @include wHeight(40);
    //height: 100%;
    @include wHeight(60);
    position: absolute;
    @include Left(0);
    @include Top(0);
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }

  .logo {
    @include Width(500);
    @include wHeight(60);
    @include LineHeight(60);
    text-align: center;
    position: absolute;
    @include Left(0);
    right: 0;
    top: 0;

    margin: auto;
    display: flex;
    flex-direction: column;

    justify-content: center;
    cursor: pointer;

    .title {
      @include FontSize(36);
      @include LetterSpacing(3);
      @include wHeight(50);
      font-family: Oppo, serif;

      @include MarginBottom(15);
      font-weight: 600;
      font-family: Tencent;
    }
  }

  .tool {
    position: absolute;
    @include wHeight(60);
    top: 0;
    z-index: 10;
    @include Top(10);
    @include Right(100);
    @include Width(130);
    // @include Top(10);
    font-family: SJyunhei, serif;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    @include FontSize(20);
    cursor: pointer;
    > div {
      @include PaddingLeft(2);
      @include PaddingRight(2);
    }
  }

  .time {
    position: absolute;
    @include wHeight(60);

    @include Top(10);

    @include Right(30);
    @include FontSize(20);
    font-family: SJyunhei;
    display: flex;
    justify-content: center;
    align-items: center;

    span:nth-of-type(1) {
      display: inline-block;
      @include MarginRight(10);
    }
  }
}

.back {
  cursor: pointer;
  position: fixed;
  @include Top(40);
  @include Right(60);
  z-index: 102;
}
</style>
