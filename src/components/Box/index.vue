<!-- box -->
<template>
    <div class="box">
        <slot></slot>
    </div>
</template>

<script lang="ts" setup>
const props = defineProps(['width', 'height'])
</script>
<style lang="scss" scoped>
.box {
    position: relative;
    @include boxWidth(v-bind('props.width'));
    @include boxhHeight(v-bind('props.height'));
    @include MarginBottom(10);
    @include BorderRadius(8);
    @include FontSize(14);
    @include hLineHeight(18);
    @include LetterSpacing(0.5);
    overflow: hidden;
    //   background: rgba(0, 0, 0, 0.123);
}
</style>
