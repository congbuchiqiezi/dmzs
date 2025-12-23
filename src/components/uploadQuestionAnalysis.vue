<template>
  <view class="upload-analysis">
    <view v-if="question.knowledges && question.knowledges.join('').length" class="upload-analysis__knowledges">
      <view class="knowledges-title">
        考点
      </view>
      <view v-for="(knowItem, index) in question.knowledges" :key="index" class="knowledges-item">
        {{ knowItem.name }}
      </view>
    </view>
    <view class="upload-analysis__answer">
      <view class="answer-title">
        解答
      </view>
      <view v-if="question.answerStep" class="answers-item">
        {{ question.answerStep }}
      </view>
      <view v-if="question.answerStepPics && question.answerStepPics.length">
        <ImageRender v-for="(item, index) in question.answerStepPics" :key="index" :src="item" />
      </view>
    </view>
    <view v-if="isAnswer" class="upload-analysis__answer">
      <view class="answer-title">
        答案
      </view>
      <view v-if="question.myAnswer" class="answers-item">
        {{ question.myAnswer }}
      </view>
      <view v-if="question.myAnswerPics && question.myAnswerPics.length">
        <ImageRender v-for="(item, index) in question.myAnswerPics" :key="index" :src="item" />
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
    isAnswer: {
      type: Boolean,
      default: true,
    },
  },
}
</script>

<style lang="scss" scoped>
.upload-analysis {
  &__knowledges, &__answer {
    margin-bottom: 20rpx;
    [class$="-title"] {
      font-size: 30rpx;
      font-weight: 500;
      color: #ffba1d;
      margin-bottom: 6rpx;
    }
    [class$="-item"] {
      font-size: 26rpx;
      color: #333333;
      line-height: 1.5;
      margin-bottom: 4rpx;
    }
  }
}
</style>
