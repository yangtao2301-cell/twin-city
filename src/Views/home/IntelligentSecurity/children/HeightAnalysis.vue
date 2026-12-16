<template>
  <div class="control">
    <div class="top">
      <div>限高分析</div>
    </div>
    <div class="params">
      <div class="item">
        <div class="label">
          <div>限制高度</div>
          <div style="color: #b6b6cf">({{ elevation }}m)</div>
        </div>
        <div class="content">
          <div class="range">
            <input class="range11" type="range" v-model="elevation" :min="0" :max="300" />
          </div>
        </div>
      </div>

      <div class="item">
        <div class="label">超出颜色</div>
        <div class="content">
          <input type="color" v-model="color" style="width: 100%" />
        </div>
      </div>
      <div class="item">
        <div class="label">不透明度</div>
        <div class="content">
          <input type="number" v-model="opacity" style="width: 100%" :min="0" :max="1" :step="0.1" />
        </div>
      </div>
      <div class="item">
        <div class="label">限高面</div>
        <div class="content">
          <input type="checkbox" v-model="areaShow" />
          是否显示限高面
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
// 高度
const elevation = ref(100)

// 颜色
const color = ref('#ff0000')

// 透明度
const opacity = ref(0.4)

// 限高面是否显示
const areaShow = ref(true)
</script>

<style scoped type="scss">
.control {
  width: 250px;
  max-height: 90vh;
  position: absolute;
  background: url('./images/popup_content.png') no-repeat;
  background-size: 100% 100%;
  z-index: 10;

  right: 360px;
  bottom: 70px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  border-radius: 20px;
}

.control .top {
  width: calc(100% - 20px);
  font-family: Tencent;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 15px;
  font-weight: bold;
  font-size: 18px;
  color: #ffffff;
  border-radius: 20px;
}

.control .params {
  width: calc(100% - 40px);
  max-height: calc(100% - 60px);
  overflow-y: auto;
  padding: 10px 20px;
  padding-bottom: 20px;
}

.params .title {
  color: #ffffff;
  font-family: Tencent;
  margin-bottom: 10px;
}

.params .item {
  display: flex;
  margin-bottom: 10px;
  align-items: center;
}

.params .item .label {
  width: 100px;
  text-align: center;
}

.params .item .content {
  width: 220px;
  display: flex;
  align-items: top;
  justify-content: space-around;
}

.params .item .content span {
  color: rgba(0, 0, 0, 0.2);
  font-size: 12px;
}

input[type='color'] {
  width: 50px;
  height: 25px;
  border: 0;
  outline: none;
  border-radius: 5px;
}

input[type='color']::-webkit-color-swatch-wrapper {
  border-radius: 5px;
  padding: 0;
}

input[type='color']::-webkit-color-swatch {
  /* height: 20px;
    width: 55px; */
  position: relative;
  /* left: -4px;
    top: -4px; */
  border: 0;
  border-radius: 5px;
  border: 1px rgba(0, 0, 0, 0.2) solid;
}

input[type='number'] {
  height: 25px;
  background: rgba(0, 0, 0, 0.2);
  color: #fff;
  border: 1px solid #343a41;
  border-radius: 5px;
  padding: 0px 5px;
}

input[type='checkbox'] {
  width: 18px;
  height: 18px;
  background-color: rgba(0, 0, 0, 0.2) !important;
}

.range {
  position: relative;
  height: 200px;
  width: 50px;
  overflow: hidden;
}

input[type='range'] {
  position: absolute;
  transform: rotate(270deg);

  width: 200px;
  left: -75px;
  bottom: 92px;
}
</style>
