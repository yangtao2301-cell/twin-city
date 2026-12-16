<template>
  <div class="weather">
    <a-divider orientation="left" style="border-color: #ddd; color: #fff" dashed>天气</a-divider>
    <div class="weathertype">
      <div @click="WeatherClick(item)" class="type" v-for="item in WeatherType" :key="item.name">
        <img :src="item.icon" alt="" />
        {{ item.name }}
      </div>
    </div>
    <a-divider orientation="left" style="border-color: #ddd; color: #fff" dashed>时间</a-divider>
    <div class="slider__content">
      <div class="slider--time">{{ sliderFormat(currentTime) }}</div>
      <el-slider v-model="currentTime" :max="86380" :min="1" :step="60 * 10" :show-tooltip="false" class="elSlider" @change="changeTimeSilde" />
    </div>

    <div class="open-dark">
      <div class="dark-item">
        <span>黑暗模式:</span>
        <el-switch v-model="isDark" @change="changeDarkMode" class="ml-2" style="--el-switch-on-color: #0c0c0c; --el-switch-off-color: #ccc" />
      </div>
    </div>

    <div class="init"><span @click="weatherInit">初始化</span></div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'

//初始化天气
const weatherInit = () => {}

//天气类型
const WeatherType = ref([
  {
    name: '晴天',
    icon: require('./img/晴天.png')
  },
  {
    name: '阴天',
    icon: require('./img/阴天.png')
  },
  {
    name: '小雨',
    icon: require('./img/小雨.png')
  },
  {
    name: '小雪',
    icon: require('./img/小雪.png')
  }
])

//天气的点击事件
const WeatherClick = (val: any) => {}

const isDark = ref(false)

const currentTime = ref(8 * 60 * 60 + 53 * 60)

//滑动条的执行函数
const sliderFormat = (val: number) => {
  let result = (val / 60 / 60).toFixed(2).split('.')
  let hour = result[0]
  let minutes = (~~(Number('0.' + result[1]) * 60)).toString().padStart(2, '0')

  return hour + ':' + minutes
}

const changeTimeSilde = async (val: number) => {
  let result = (val / 60 / 60).toFixed(2).split('.')
  let hour = result[0]
  let minutes = (~~(Number('0.' + result[1]) * 60)).toString().padStart(2, '0')

  return hour + ':' + minutes
}

/**
 * 开启/关闭黑暗模式
 * @param val
 */
const changeDarkMode = (val: boolean) => {}
</script>
<style lang="scss" scoped>
.weather {
  position: absolute;
  @include Width(300);
  @include Top(80);
  @include Right(160);
  @include Padding(10, 10, 10, 10);
  border-radius: 2%;
  margin: auto;
  overflow-y: auto;
  overflow-x: hidden;
  z-index: 10;
  background: rgba(28, 39, 52, 0.8);
  font-family: Tencent;

  .tip {
    @include FontSize(12);

    .colsehuanjing {
      @include Padding(3.5, 2, 5, 2);

      cursor: pointer;

      &:hover {
        color: aqua;
      }
    }

    // color: aqua;
  }

  .weathertype {
    width: 100%;
    @include Padding(10, 0, 10, 0);
    display: flex;
    justify-content: space-around;
    align-items: center;
    flex-wrap: wrap;
    @include FontSize(14);
    //white-space:nowrap
    text-align: center;
    word-break: keep-all;
    white-space: nowrap;

    .type {
      //@include Width(50);
      width: 24%;
      @include hHeight(50);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      @include Padding(10, 15, 10, 15);

      cursor: pointer;

      img {
        // display: flex;

        @include MarginBottom(7);
        @include Width(20);
      }

      &:hover {
        background: rgba(0, 0, 0, 0.24);
      }
    }

    /*  .type img{
            @include Width(26);
            @include hHeight(26)
        } */
  }

  .TimeType {
    width: 100%;
    @include hHeight(80);
    display: flex;
    justify-content: space-around;
    align-items: center;
    flex-wrap: wrap;
    @include FontSize(14);
    //white-space:nowrap
    text-align: center;
    word-break: keep-all;
    white-space: nowrap;

    .type {
      //@include Width(50);
      width: 24%;
      @include hHeight(50);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      @include Padding(10, 15, 10, 15);

      cursor: pointer;

      img {
        // display: flex;

        @include MarginBottom(7);
        @include Width(20);
      }

      &:hover {
        background: rgba(0, 0, 0, 0.24);
      }
    }

    /*  .type img{
            @include Width(26);
            @include hHeight(26)
        } */
  }

  .slider__content {
    display: flex;
    align-items: center;
    @include Padding(0, 25, 0, 25);

    .slider--time {
      color: #fff;
      @include Width(40);
      @include FontSize(14);
    }

    .elSlider {
      @include Width(300);
      @include MarginLeft(10);
      border-radius: 50%;

      ::v-deep(.el-slider__bar) {
        animation: liuguang 2s infinite linear;
      }

      ::v-deep(.el-slider__runway) {
        background-color: transparent;
      }

      ::v-deep(.el-slider__button) {
        @include Width(15);
        @include wHeight(15);
        @include MarginLeft(8);
        border-color: rgb(102, 221, 255);
        background: radial-gradient(rgba(102, 221, 255, 0.9), rgba(0, 0, 0, 0.8));
      }
    }
  }

  .open-dark {
    margin-top: 10px;
    display: flex;
    justify-content: space-between;
    @include FontSize(16);
    .dark-item {
      display: flex;
      align-items: center;
    }
    span {
      @include MarginRight(10);
    }
  }
  .init {
    cursor: pointer;
    @include FontSize(16);
    @include MarginTop(20);
    @include MarginBottom(10);
    span {
      border: 1px solid #fff;
      @include Padding(3, 5, 3, 5);
      &:hover {
        color: #409eff;
      }
    }
  }
}
</style>
