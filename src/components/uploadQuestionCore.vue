<template>
  <view class="upload-question">
    <view v-if="question.pics && question.pics.length" class="upload-question__pics">
      <ImageRender v-for="(item, index) in question.pics" :key="index" :src="item" :preview-img="$attrs['preview-img']" />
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
.upload-question {
  &__pics {
    margin-bottom: 20rpx;
  }
}
</style>
