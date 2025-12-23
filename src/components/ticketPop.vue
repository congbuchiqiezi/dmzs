<template>
  <view class="ticket" @click.stop="goToGrowth">
    <image class="ticket-img" src="../static/coupons/ticket_bg.png" />
    <view class="ticket-count">
      {{ count }}
      <view class="ticket-unit">
        {{ unit }}
      </view>
    </view>
    <view v-if="count > 0" class="ticket-name">
      {{ name }}
    </view>
    <view v-else class="ticket-name">
      <view class="ticket-task">
        去做任务
      </view>领券
    </view>
  </view>
</template>

<script>
export default {
  props: {
    count: {
      type: Number,
      default: 0,
    },
    unit: {
      type: String,
      default: '张',
    },
    name: {
      type: String,
      default: '',
    },
  },
  emits: ['goToGrowth'],
  methods: {
    goToGrowth() {
      if (this.count > 0)
        return
      this.$emit('goToGrowth')
    },
  },
}
</script>

<style lang="scss" scoped>
.ticket {
  position: fixed;
  bottom: 358rpx;
  right: 0;
  width: 138rpx;
  height: 102rpx;

  &-img {
    width: 138rpx;
    height: 102rpx;
    position: relative;
  }

  &-count {
    position: absolute;
    top: 18rpx;
    justify-content: center;
    display: flex;
    font-size: 40rpx;
    width: 100%;
    font-weight: 500;
    text-align: center;
    color: #ff8647;
  }

  &-unit {
    font-size: 16rpx;
    margin-top: 24rpx
  }

  &-name {
    font-size: 22rpx;
    position: absolute;
    display: flex;
    width: 100%;
    bottom: 2rpx;
    justify-content: center;
    text-align: center;
    color: #845B0A;
  }

  &-task {
    color: #fc5324;
  }
}
</style>
