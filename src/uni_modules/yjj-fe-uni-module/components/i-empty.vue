<template>
  <view class="empty" :style="{ padding, backgroundColor, borderRadius }">
    <image class="img" :src="`${resourceUrl}empty.png`" mode="widthFix" />
    <view class="text">
      暂无数据
    </view>
  </view>
</template>

<script>
export default {
  props: {
    padding: {
      type: String,
      default: '150rpx 0',
    },
    backgroundColor: {
      type: String,
      default: '#fff',
    },
    borderRadius: {
      type: String,
      default: '0',
    },
  },
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/common/images/`,
    }
  },
}
</script>

<style lang="scss" scoped>
.empty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  .img {
    width: 384rpx;
    height: 248rpx;
    margin-bottom: 12rpx;
  }
  .text {
    font-size: 30rpx;
    color: #939393;
  }
}
</style>
