<template>
  <view v-if="question.blocks" class="kb-analysis">
    <view v-if="question.knowledges && question.knowledges.join('').length" class="kb-analysis__knowledges">
      <view class="knowledges-title">
        考点
      </view>
      <view v-for="(knowItem, index) in question.knowledges" :key="index" class="knowledges-item">
        {{ knowItem.name }}
      </view>
    </view>
    <view v-if="question.blocks.explanations && question.blocks.explanations.join('').length" class="kb-analysis__explan">
      <view class="explan-title">
        解析
      </view>
      <view v-for="(exItem, index) in question.blocks.explanations" :key="index" class="explan-item">
        <HtmlRender :content="exItem" />
      </view>
    </view>
    <view v-if="question.blocks.solutions && question.blocks.solutions.join('').length" class="kb-analysis__solu">
      <view class="solu-title">
        解答
      </view>
      <view v-for="(soItem, index) in question.blocks.solutions" :key="index" class="solu-item">
        <HtmlRender :content="soItem" />
      </view>
    </view>
    <view v-if="isAnswer && question.blocks.answers && question.blocks.answers.join('').length" class="kb-analysis__answers">
      <view class="answers-title">
        答案
      </view>
      <view v-for="(ansItem, index) in question.blocks.answers" :key="index" class="answers-item">
        <HtmlRender v-if="!Array.isArray(ansItem)" :content="ansItem" />
        <view v-for="(ele, ix) in ansItem" v-else :key="ix">
          <HtmlRender :content="ele" />
        </view>
      </view>
    </view>
    <view v-if="question.comment" class="kb-analysis__comment">
      <view class="comment-title">
        点评
      </view>
      <view class="comment-item">
        <HtmlRender :content="question.comment" />
      </view>
    </view>
    <view v-if="question.refer_exampapers && question.refer_exampapers.join('').length" class="kb-analysis__source">
      <view class="source-title">
        试题来源
      </view>
      <view v-for="(sourceItem, index) in question.refer_exampapers" :key="index" class="source-item">
        {{ sourceItem }}
      </view>
    </view>
  </view>
</template>

<script>
import htmlRender from './htmlRender.vue'

export default {
  components: { HtmlRender: htmlRender },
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
.kb-analysis {
  &__knowledges, &__explan, &__solu, &__answers, &__comment, &__source {
    margin-bottom: 32rpx;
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
      overflow-x: scroll;
    }
  }
}
</style>
