<template>
  <view v-if="question.blocks" class="kb-question">
    <view v-if="question.description" class="kb-question__description">
      <HtmlRender :content="question.description" />
    </view>
    <view v-for="(item, index) in question.blocks.stems" :key="index" class="kb-question__stem">
      <view class="stem">
        <HtmlRender :content="item.stem" />
      </view>
      <template v-if="item.options">
        <slot name="options" :props="{ options: item.options }">
          <view v-for="(option, opIndex) in item.options" :key="opIndex" class="option">
            <slot name="option" :props="{ option, opIndex }">
              <HtmlRender :prefix="`${opIndex}、`" :content="option" />
            </slot>
          </view>
        </slot>
      </template>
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
  },
}
</script>

<style lang="scss" scoped>
.kb-question {
  &__description {
    margin-bottom: 20rpx;
  }
  &__description, &__stem {
    font-size: 28rpx;
    color: #272727;
    line-height: 54rpx;
    overflow-x: scroll;
    .stem, .option {
      margin-bottom: 10rpx;
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}
</style>
