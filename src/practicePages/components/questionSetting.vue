<template>
  <view class="question-setting">
    <view class="hard-question">
      <view class="hard-question__title">
        练习题量
      </view>
      <u-number-box v-model="localTotal" :max="15" @change="handleTotalChange">
        <template #minus>
          <view class="number-circle">
            <u-icon name="minus" size="28rpx" color="#00C196" />
          </view>
        </template>
        <template #input>
          <view class="number-input">
            {{ localTotal }}
          </view>
        </template>
        <template #plus>
          <view class="number-circle">
            <u-icon name="plus" size="28rpx" color="#00C196" />
          </view>
        </template>
      </u-number-box>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    practice: {
      type: Object,
      required: true,
      default: () => ({}),
    },
  },
  emits: ['totalChange'],
  data() {
    return {
      localTotal: 0,
    }
  },
  watch: {
    'practice.total': {
      immediate: true,
      handler(newVal) {
        this.localTotal = newVal
      },
    },
  },
  methods: {
    handleTotalChange(value) {
      this.$emit('totalChange', value.value)
    },
  },
}
</script>

<style lang="scss" scoped>
.question-setting {
  .hard-question {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 0;
    &__title {
      font-size: 28rpx;
      font-weight: 500;
      color: #333333;
      margin-bottom: 10rpx;
    }
    .number-circle {
      width: 46rpx;
      height: 46rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #E2FFF9;
      border-radius: 50%;
    }
    .number-input {
      font-size: 32rpx;
      font-weight: 500;
      color: #333333;
      margin: 0 40rpx;
    }
  }
}
</style>
