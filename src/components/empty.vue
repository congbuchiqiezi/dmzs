<template>
  <view class="empty" :style="{ marginTop }">
    <image v-if="imageShow" class="empty-icon" :src="`${resourceUrl}empty.png`" />
    <view class="empty-text" :style="{ fontSize }">
      暂无数据
    </view>
  </view>
</template>

<script>
export default {
  props: {
    marginTop: {
      type: String,
      default: '0',
    },
    imageShow: {
      type: Boolean,
      default: true,
    },
    fontSize: {
      type: String,
      default: '30rpx',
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
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  .empty-icon {
    width: 384rpx;
    height: 248rpx;
  }
  .empty-text {
    font-size: 30rpx;
    color: #939393;
    margin-top: 12rpx;
  }
}
</style>
