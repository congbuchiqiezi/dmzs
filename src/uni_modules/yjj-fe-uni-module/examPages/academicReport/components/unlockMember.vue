<template>
  <view v-if="showVip && !visible" class="member" @click="jumpVip">
    <image class="member-icon" :src="`${resourceUrl}lock.png`" />
    <view class="member-title">
      {{ title }}
    </view>
    <view class="member-btns">
      <view class="member-btns__btn">
        立即开通
      </view>
      <u-icon name="arrow-right" size="22rpx" color="#00C196" />
    </view>
  </view>
</template>

<script>
import { isHFSApp, isHFSStudent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  props: {
    title: {
      type: String,
      default: '',
    },
    visible: {
      type: Boolean,
      default: false,
    },
    eventId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/exam/images/academicReport/`,
    }
  },
  computed: {
    showVip() {
      // #ifdef H5
      if (isHFSStudent()) {
        return false
      }
      // #endif
      return true
    },
  },
  methods: {
    jumpVip() {
      // #ifdef H5
      if (isHFSApp()) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 8, eventId: this.eventId, data: { eventId: this.eventId } }))
      }
      if (isMiniProgram()) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      // #endif
      return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
  },
}
</script>

<style lang="scss" scoped>
.member {
  width: 100%;
  display: flex;
  align-items: center;
  height: 58rpx;
  background: #DCFFF7;
  border-radius: 16rpx;
  padding: 0 20rpx;
  justify-content: space-between;
  margin-top: 24rpx;
  &-icon {
    width: 20rpx;
    height: 24rpx;
    margin-right: 14rpx;
  }
  &-title {
    font-size: 24rpx;
    color: #00C196;
    flex: 1;
  }
  &-btns {
    display: flex;
    align-items: center;
    &__btn {
      font-size: 26rpx;
      font-weight: bold;
      color: #00C196;
      margin-right: 4rpx;
    }
  }
}
</style>
