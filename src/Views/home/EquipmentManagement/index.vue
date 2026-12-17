<template>
  <Left v-if="!animationShow" />
  <Right v-if="!animationShow" />

  <FloatButton :btn_data="btn_data"></FloatButton>

  <Animation v-if="animationShow" />
</template>

<script lang="ts" setup>
import { onBeforeUnmount, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useCityPanorama } from '@/Layout/Player/panorama'
import { useDivision } from '@/Layout/Player/division'
import { useEconomicsGrid } from '@/Layout/Player/economicsGrid'

import FloatButton from '@/components/FloatButton/index.vue'

import Left from './Panel/left/index.vue'
import Right from './Panel/right/index.vue'
import Animation from './children/Animation.vue'

const animationShow = ref(false)
const cityPanorama = useCityPanorama()
const division = useDivision()
const economicsGrid = useEconomicsGrid()

const divisionId = 2
const gridId = 3

async function exitPanorama(nextId?: number) {
  try {
    await cityPanorama.exit(nextId === divisionId || nextId === gridId)
  } catch (error) {
    console.error(error)
    ElMessage.error({ message: '退出全景失败，请重试', grouping: true })
    return false
  }
}

const btn_data = reactive([
  {
    id: 0,
    name: '城市漫游',
    init: () => {
      animationShow.value = true
    },
    exit: () => {
      animationShow.value = false
    }
  },
  {
    id: 1,
    name: '虚拟现实',
    async init() {
      try {
        await cityPanorama.enter()
      } catch (error) {
        console.error(error)
        await exitPanorama()
        ElMessage.error('进入全景失败，请检查飞渡连接及渲染端图片路径')
        return false
      }
    },
    exit: exitPanorama
  },
  {
    id: divisionId,
    name: '行政区划',
    async init() {
      if (await exitPanorama(divisionId) === false) return false
      return division.enter()
    },
    exit: division.exit
  },
  {
    id: gridId,
    name: '经济态势',
    init: economicsGrid.enter,
    exit: (nextId?: number) => economicsGrid.exit(nextId === divisionId)
  }
])

onBeforeUnmount(() => {
  // 离开页面时，清除所有的分析内容
  btn_data.forEach(item => {
    if (item.id === gridId) economicsGrid.dispose()
    else item.exit()
  })
})
</script>
<style lang="scss" scoped>
.info_list {
  @include MarginBottom(10);
  @include MarginLeft(10);
  @include Width(280);
  .item {
    display: flex;
    @include Width(400);
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #ffffff2a;
    @include Padding(8, 5, 8, 5);
    .info {
      @include FontSize(16);
      display: flex;
      align-items: center;
      .img {
        margin-right: 5px;
      }
    }
    .count {
      @include FontSize(18);
      font-family: PangMenZhengDao;
      color: #00ffff;
      color: rgb(19, 174, 255);
    }
  }
}
</style>
