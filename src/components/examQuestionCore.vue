<template>
  <view class="exam-question">
    <view v-if="question.pics && question.pics.length" class="exam-question__pics">
      <ImageRender v-for="(item, index) in question.pics" :key="index" :src="item" :preview-img="$attrs['preview-img']" />
    </view>
    <view v-if="question.options">
      <view v-for="(option, opIndex) in question.options" :key="opIndex" class="option">
        <slot name="option" :props="{ option, opIndex: option }" />
      </view>
    </view>
  </view>
</template>

<script>
import imageRender from './imageRender.vue'

export default {
  components: { ImageRender: imageRender },
  props: {
    question: {
      type: Object,
      required: true,
      default: () => ({}),
    },
  },
}
</script>

<style lang="scss" scoped>
.exam-question {
  &__pics {
    margin-bottom: 20rpx;
  }
}
</style>
