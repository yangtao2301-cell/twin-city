<!--
 * @Author: zhoujieyu zhoujieyu_web@163.com
 * @Date: 2024-10-08 09:24:09
 * @LastEditors: zhoujieyu zhoujieyu_web@163.com
 * @LastEditTime: 2024-10-09 17:04:15
 * @FilePath: \Code\src\components\FloatButton\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="float_list">
    <div v-for="(item, i) in props.btn_data" :key="item.id">
      <div @click="click(item)" :class="activeIndex === i && isClick ? 'btn active' : 'btn'">
        <div class="text">{{ item.name }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits, PropType, onBeforeUnmount } from 'vue'

const isClick = ref(false)

interface btn {
  name: string
  id: number
  init?(): void | Promise<boolean | void>
  exit?(nextId?: number): void | Promise<boolean | void>
}

const props = defineProps({
  btn_data: {
    type: Array as PropType<Array<btn>>,
    required: true
  }
})

let activeIndex = ref(0)

const emit = defineEmits(['change'])
const lastClick = ref(-1)

let busy = false
let queued: btn | undefined
let disposed = false
onBeforeUnmount(() => { disposed = true })

const click = async (item: btn) => {
  if (busy) {
    // 异步进入期间保留最后一次切换操作。
    queued = item
    return
  }
  busy = true
  try {
    const previous = props.btn_data.find(entry => entry.id === lastClick.value)
    if (previous?.exit && (await previous.exit(item.id)) === false) return
    if (disposed) return
    activeIndex.value = item.id
    isClick.value = previous?.id !== item.id
    if (isClick.value && item.init && (await item.init()) === false) isClick.value = false
    lastClick.value = isClick.value ? item.id : -1
    if (!disposed) emit('change', { id: activeIndex.value, name: item.name, active: isClick.value, lastClick: lastClick.value })
  } finally {
    busy = false
    const next = queued
    queued = undefined
    if (next && !disposed) await click(next)
  }
}
</script>

<style lang="scss" scoped>
.float_list {
  z-index: 99;
  display: flex;
  justify-content: space-around;
  position: fixed;
  flex-direction: column;
  @include Width(200);
  @include Top(135);
  @include Left(505);

  .btn {
    @include Width(130);
    @include hHeight(40);
    margin-bottom: 10px;
    background: url('./normal.png') no-repeat;
    background-size: 100% 100%;
    cursor: pointer;
    .text {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      @include FontSize(16);
      color: #fff;
      font-family: Tencent;
      @include PaddingBottom(3);
    }
  }
  & .active {
    background: url('./active.png') no-repeat;
    background-size: 100% 100% !important;
  }
}
</style>
