<template>
  <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" bg-color="transparent">
    <view v-if="popup.style === 'mall'" class="mall-popup">
      <view class="mall-popup__content">
        <view class="title">
          提示
        </view>
        <view class="desc">
          {{ popup.content }}
        </view>
        <view v-if="popup.singleBtn" class="btn" @click="exchangePopup">
          马上去兑换
        </view>
        <view v-else class="btns">
          <view class="btns-btn active" @click="closePopup">
            取消
          </view>
          <view class="btns-btn" @click="submitPopup">
            确定使用
          </view>
        </view>
        <view class="count">
          当前有<view class="active">
            {{ popup.count }}
          </view>张{{ popup.name }}
        </view>
        <view class="close" @click="closePopup">
          <u-icon name="close" color="#000" bold size="28rpx" />
        </view>
      </view>
      <view class="mall-popup__bg">
        <view class="before" />
        <view class="after" />
      </view>
    </view>
  </u-popup>
</template>

<script>
export default {
  props: {
    popup: Object,
  },
  emits: ['close', 'submit', 'exchange'],
  data() {
    return {

    }
  },
  methods: {
    closePopup() {
      this.$emit('close')
    },
    submitPopup() {
      this.$emit('submit')
    },
    exchangePopup() {
      this.$emit('exchange')
    },
  },
}
</script>

<style lang="scss" scoped>
.mall-popup {
  position: relative;
  width: 600rpx;
  background: #ffffff;
  border-radius: 60rpx;

  &__content {
    position: relative;
    width: 100%;
    padding: 48rpx 40rpx 34rpx;
    z-index: 1;

    .title {
      font-size: 40rpx;
      font-weight: bold;
      color: #333333;
      text-align: center;
      margin-bottom: 28rpx;
    }

    .desc {
      font-size: 28rpx;
      color: #333333;
      line-height: 40rpx;
      background: #f6f6f6;
      border-radius: 20rpx;
      justify-content: center;
      text-align: center;
      padding: 20rpx;
      margin-bottom: 40rpx;
    }

    .btn {
      width: 372rpx;
      height: 84rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      font-weight: 500;
      color: #ffffff;
      background: linear-gradient(225deg, #ffc749, #ffba1d);
      border-radius: 106rpx;
      margin: 0 auto 12rpx;
    }

    .btns {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

      &-btn {
        width: 212rpx;
        height: 84rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
        font-weight: 500;
        color: #ffffff;
        background: linear-gradient(225deg, #ffc749, #ffba1d);
        border-radius: 106rpx;
        margin: 0 auto 12rpx;

        &.active {
          color: #939393;
          background: #e6e6e6;
        }
      }
    }

    .count {
      display: flex;
      font-size: 24rpx;
      text-align: center;
      justify-content: center;
      color: #939393;
      line-height: 34rpx;

      .active {
        color: #FFB100;
      }
    }

    .close {
      position: absolute;
      right: 24rpx;
      top: 24rpx;
    }
  }

  &__bg {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    border-radius: 60rpx;

    .before,
    .after {
      position: absolute;
      top: 0;
      height: 100%;
      opacity: 0.08;
      border-radius: 50%;
      filter: blur(100rpx);
    }

    .before {
      left: 0;
      width: 252rpx;
      height: 166rpx;
      background: #67fffe;
    }

    .after {
      right: 0;
      width: 302rpx;
      height: 316rpx;
      background: #ffba1d;
    }
  }
}
</style>
