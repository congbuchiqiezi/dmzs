<template>
  <view class="exam-analysis">
    <view v-if="question.knowledges && question.knowledges.join('').length" class="exam-analysis__knowledges">
      <view class="knowledges-title">
        考点
      </view>
      <view v-for="(knowItem, i) in question.knowledges" :key="i" class="knowledges-item">
        {{ knowItem.name }}
      </view>
    </view>
    <view v-if="isAnswer && question.answer" class="exam-analysis__answers">
      <view class="answer-title">
        答案
      </view>
      <view class="answers-item">
        {{ question.answer }}
      </view>
    </view>
    <view v-if="isAnswer && question.referAnswer && question.referAnswer.length" class="exam-analysis__answers">
      <view class="answer-title">
        答案<view class="change" @click="nextAnswer">
          <u-icon name="reload" size="30rpx" color="#ffba1d" />切换
        </view>
      </view>
      <ImageRender :src="question.referAnswer[index]" />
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
  data() {
    return {
      index: 0,
    }
  },
  methods: {
    nextAnswer() {
      this.index++
      if (this.index >= this.question.referAnswer.length) {
        this.index = 0
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.exam-analysis {
  &__knowledges, &__answers {
    margin-bottom: 20rpx;
    [class$="-title"] {
      font-size: 30rpx;
      font-weight: 500;
      color: #ffba1d;
      margin-bottom: 6rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .change {
        display: flex;
        align-items: center;
        color: #ffba1d;
        font-weight: 400;
      }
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
