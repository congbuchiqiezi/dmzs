<template>
  <view class="ques-correct">
    <image
      class="ques-correct-icon"
      src="../../../static/paper/icon-ques-correct.png"
      mode="scaleToFill"
    />
    <view class="ques-correct-tips" @click="click">
      <view>考后错题订正，是成绩进步的最有效方法。</view>
      <rich-text :nodes="content" />
    </view>
  </view>
</template>

<script>
import { isHFSApp, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      content: '<div>立即开启：<span style="color: #00C196">考后提升，只需黄金3步 ></span></div>',
    }
  },
  computed: {
    isHFSApp() {
      return isHFSApp()
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  methods: {
    click() {
      if (this.isHFSApp) {
        return nativeBridge.callHandler('goBack', 'goBack')
      }
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateBack()
      }
      return uni.navigateBack()
    },
  },
}
</script>

<style lang="scss" scoped>
.ques-correct {
  display: flex;
  align-items: center;
  background: #F2FFFC;
  border-radius: 16rpx;
  padding: 10rpx 18rpx;
  margin: 16rpx 28rpx;
  &-icon {
    width: 52rpx;
    height: 52rpx;
    margin-right: 16rpx;
  }
  &-tips {
    font-size: 24rpx;
    color: #6d6d6d;
  }
}
</style>
