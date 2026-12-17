<template>
  <section class="animation animate__animated animate__faster animate__fadeInRight" aria-label="城市漫游">
    <div class="controls">
      <button :disabled="stopping || !tours.length" :aria-pressed="loop" @click="toggleLoop">
        {{ loop ? '取消轮播' : '自动轮播' }}
      </button>
      <button :disabled="stopping || pausePending || phase === 'idle'" @click="togglePause">
        {{ paused ? '继续' : '暂停' }}
      </button>
      <button :disabled="stopping || phase === 'idle'" @click="stop">停止</button>
    </div>
    <div v-if="message" class="message" role="status">
      {{ message }}
      <button v-if="retry" @click="reload++">重试</button>
    </div>
    <div ref="list" class="list">
      <button v-for="(tour, i) in tours" :key="tour.uuid || tour.id" class="item"
        :aria-pressed="selected === i" :disabled="stopping" @click="play(i)">
        <img v-if="tour.image" :src="tour.image" alt="" @error="tour.image = ''" />
        <span>{{ tour.name }}</span>
      </button>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { ref, watch, nextTick } from 'vue'
import { camera, tourFinished, request, Tour, Camera } from '@/Layout/Player/camera'

const tours = ref<Tour[]>([])
const selected = ref(-1)
const message = ref('')
const retry = ref(false)
const reload = ref(0)
const loop = ref(false)
const paused = ref(false)
const stopping = ref(false)
const phase = ref<'idle' | 'playing' | 'waiting'>('idle')
const list = ref<HTMLElement>()
const fullMask = 0x1 | 0x2 | 0x4 | 0x8
let timer: number | undefined
let generation = 0
let playback = 0
const pausePending = ref(false)
const interval = 3000
let remaining = interval
let deadline = 0

function reset() {
  playback++
  pausePending.value = stopping.value = false
  window.clearTimeout(timer)
  phase.value = 'idle'
  paused.value = loop.value = false
}

watch([camera, reload], async ([api], _, cleanup) => {
  const version = ++generation
  tours.value = []
  selected.value = -1
  stopping.value = retry.value = false
  message.value = api ? '正在获取导览…' : '等待三维场景就绪…'
  if (!api) return
  cleanup(() => {
    generation++
    if (phase.value === 'playing' && camera.value === api) {
      request(api.stopAnimation()).catch(() => {})
    }
    reset()
  })
  try {
    const data = await request(api.getAnimationList())
    if (version !== generation) return
    // 不同版本会直接返回数组，或将数组放在响应对象中。
    const rows = Array.isArray(data) ? data : Object.values(data).find(Array.isArray)
    if (!Array.isArray(rows) || !rows.every(row => Number.isInteger(row.id) && typeof row.name === 'string')) {
      throw new Error('Invalid tour list')
    }
    tours.value = rows
    message.value = rows.length ? '' : '当前工程暂无导览'
    retry.value = !rows.length
    // 限制并发，避免大量缩略图阻塞播放指令。
    let index = 0
    async function loadImages(source: Camera) {
      while (version === generation && index < rows.length) {
        const tour = tours.value[index++]
        try {
          const { image } = await request(source.getAnimationImage(tour.name))
          if (image) tour.image = image.startsWith('data:') ? image : 'data:image/png;base64,' + image
        } catch {
          // 缩略图缺失时仍可通过名称播放。
        }
      }
    }
    await Promise.all([loadImages(api), loadImages(api), loadImages(api)])
  } catch {
    if (version !== generation) return
    message.value = '获取导览失败'
    retry.value = true
  }
}, { immediate: true })

// 仅在停止旧导览时串行等待，播放回执可能晚于用户的暂停操作。
async function stopCurrent(api: Camera) {
  const id = ++playback
  stopping.value = true
  pausePending.value = false
  try {
    await request(api.stopAnimation())
    return id === playback
  } catch {
    if (id === playback) message.value = '停止导览失败，请重试'
    return false
  } finally {
    if (id === playback) stopping.value = false
  }
}

async function play(index: number) {
  const api = camera.value
  if (!api || stopping.value || !tours.value[index]) return
  message.value = ''
  window.clearTimeout(timer)
  if (phase.value === 'playing' && !(await stopCurrent(api))) return
  const id = ++playback
  selected.value = index
  paused.value = false
  phase.value = 'playing'
  nextTick(() => list.value?.children[index]?.scrollIntoView({ block: 'nearest' }))
  try {
    // 长导览不套用普通指令的 10 秒超时，切换由结束事件驱动。
    const response = await api.playAnimation(tours.value[index].id, fullMask)
    if (response?.result) throw new Error('DTS playback failed')
  } catch {
    if (id !== playback) return
    reset()
    message.value = '播放导览失败，请重试'
  }
}

function scheduleNext() {
  window.clearTimeout(timer)
  deadline = performance.now() + remaining
  timer = window.setTimeout(() => {
    if (loop.value && !paused.value && phase.value === 'waiting') {
      play((selected.value + 1) % tours.value.length)
    }
  }, remaining)
}

watch(tourFinished, () => {
  if (phase.value !== 'playing' || stopping.value) return
  if (!loop.value) return reset()
  playback++
  pausePending.value = false
  phase.value = 'waiting'
  remaining = interval
  if (!paused.value) scheduleNext()
})

function toggleLoop() {
  loop.value = !loop.value
  if (!loop.value && phase.value === 'waiting') reset()
  if (loop.value && phase.value === 'idle') play(Math.max(0, selected.value))
}

async function togglePause() {
  const api = camera.value
  if (!api || stopping.value || pausePending.value || phase.value === 'idle') return
  message.value = ''
  paused.value = !paused.value
  if (phase.value === 'waiting') {
    if (paused.value) {
      window.clearTimeout(timer)
      remaining = Math.max(0, deadline - performance.now())
    } else {
      scheduleNext()
    }
    return
  }

  const id = playback
  pausePending.value = true
  try {
    await request(paused.value ? api.pauseAnimation() : api.resumeAnimation())
  } catch {
    if (id !== playback) return
    paused.value = !paused.value
    message.value = '导览操作失败，请重试'
  } finally {
    if (id === playback) pausePending.value = false
  }
}

async function stop() {
  const api = camera.value
  if (!api || stopping.value) return
  message.value = ''
  loop.value = false
  if (phase.value === 'playing' && !(await stopCurrent(api))) return
  reset()
}
</script>

<style lang="scss" scoped>
.animation {
  position: fixed;
  z-index: 9;
  top: 10vh;
  @include Right(40);
  width: clamp(174px, 7.8vw, 260px);
  --tour-width: clamp(126px, 6.45vw, 220px);
  max-height: 81vh;
  display: flex;
  flex-direction: column;
  gap: 1.2vh;
  color: #fff;
  font-family: Oppo, sans-serif;
  font-size: clamp(12px, .56vw, 18px);
  pointer-events: auto;

  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: -10vh -1.4vw -9vh -6vw;
    background: url('~@/assets/images/基础/right_bg_dark@2x.png') no-repeat center/100% 100%;
    pointer-events: none;
  }

  button {
    color: inherit;
    font: inherit;
    padding: 0;
    border: 0;
    cursor: pointer;
    &:focus-visible { outline: 2px solid #a1efff; outline-offset: 2px; }
    &:disabled { cursor: default; }
  }
}

.controls {
  display: grid;
  grid-template-columns: 1.55fr 1fr 1fr;
  gap: 2px;
}

.message {
  text-align: center;
  text-shadow: 0 1px 4px #001730;
  button { width: 5em; }
}

.controls button, .message button {
  font-family: Tencent, sans-serif;
  height: clamp(28px, 3.5vh, 42px);
  padding-bottom: .18em;
  white-space: nowrap;
  background: url('~@/components/FloatButton/normal.png') no-repeat center/100% 100%;
  &:hover:not(:disabled), &[aria-pressed='true'] {
    background-image: url('~@/components/FloatButton/active.png');
  }
  &:disabled { opacity: .55; }
}

.list {
  overflow-y: auto;
  padding: 5px;
  scrollbar-width: thin;
  scrollbar-color: #78dcfa88 transparent;
  .item {
    position: relative;
    display: block;
    width: var(--tour-width);
    aspect-ratio: 165 / 177;
    margin-inline: auto;
    overflow: hidden;
    border-radius: 6px;
    background: linear-gradient(155deg, #23588799, #081c35cc);
    & + .item { margin-top: 1.6vh; }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform .25s;
    }
    span {
      position: absolute;
      inset: auto 0 0;
      padding: 1.6em .4em .4em;
      background: linear-gradient(transparent, #001a30df);
      font-size: clamp(13px, .63vw, 20px);
      text-shadow: 0 1px 3px #000;
      overflow-wrap: anywhere;
    }
    &:hover:not(:disabled) img { transform: scale(1.06); }
    &[aria-pressed='true'] {
      box-shadow: 0 0 0 1px #98eaff, 0 0 6px #19bfff;
      span {
        background: linear-gradient(transparent, #045485ef);
        font-family: Tencent, sans-serif;
      }
    }
  }
}
</style>
