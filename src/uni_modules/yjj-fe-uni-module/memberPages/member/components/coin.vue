<template>
  <view class="coin">
    <view class="coin-title">
      学币套餐
    </view>
    <view class="coin-list">
      <view v-for="(item, index) in studyCoins" :key="index" class="coin-item" @click="selectCoin(item)">
        <image class="coin-item-bg" :src="resourceUrl + bgSrc(item)" />
        <view class="coin-item-name">
          {{ item.name }}
        </view>
        <view class="coin-item-cost">
          {{ item.cost }}
          <span class="coin-item-cost-unit">元</span>
        </view>
      </view>
    </view>
    <Payment ref="payment" @success="paymentSuccess" @fail="paymentFail">
      <view class="payment">
        <slot name="payment">
          <view class="payment-button" @click="paymentVIP">
            <view class="payment-button__btn">
              <view>
                立即支付 {{ currentItem.cost }} 元
              </view>
            </view>
          </view>
        </slot>
        <view class="payment-tips" @click="openProtocol">
          支付即视为同意<text class="active">
            《会员协议》
          </text>
        </view>
      </view>
    </Payment>
  </view>
</template>

<script>
import Payment from '../../components/payment.vue'
import { payThroughList } from '../util.js'

export default {
  components: { Payment },
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}`,
      studyCoins: [],
      currentItem: {},
    }
  },
  computed: {
    beProxy() {
      let prefix = ''
      // #ifdef MP-WEIXIN
      prefix = '/v1/be-proxy'
      // #endif
      return prefix
    },
    payWayList() {
      return payThroughList()
    },
  },
  created() {
    this.getCoinList()
  },
  methods: {
    async getCoinList() {
      const res = await uni.$http.get(`${this.beProxy}/v2/payments/goods-list-hfb`)
      const { studyCoins = [] } = res.data || []
      this.studyCoins = studyCoins || []
      this.currentItem = this.studyCoins[0] || {}
    },
    selectCoin(item) {
      this.currentItem = item
    },
    bgSrc(item) {
      return item.no === this.currentItem.no ? '/member/coin_selected.png' : '/member/coin_unselected.png'
    },
    paymentVIP() {
      const params = {
        couponId: '',
        goodNo: this.currentItem.no,
        goodType: 101,
        payThrough: this.payWayList[0].payThrough,
        studyCoinCount: 0,
        useStudyCoin: 3,
      }
      this.$refs.payment.paymentVIP(params)
    },
    paymentSuccess() {
      // #ifdef MP-WEIXIN
      uni.reLaunch({ url: '/pages/index/index?type=change' })
      // #endif
    },
    paymentFail(err) {
      return uni.$u.toast(err.errMsg || err)
    },
    openProtocol() {
      let url = '/pages/agreement/index'
      // #ifdef MP-WEIXIN
      url = `/pages/webview/webview?url=${encodeURIComponent(`${feConfig.mobileUrl}${url}`)}`
      // #endif
      return uni.navigateTo({ url })
    },
  },
}
</script>

<style lang="scss" scoped>
.coin {
  background: #F6F6F6;
  padding: 28rpx 28rpx 0 28rpx;
}

.coin-title {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
  padding-bottom: 28rpx;
}

.coin-list {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
}

.coin-item {
  position: relative;
  width: 220rpx;
  height: 240rpx;
  border-radius: 16rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  &-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }
  &-name {
    font-size: 26rpx;
    color: #70450F;
    z-index: 1;
  }
  &-cost {
    display: flex;
    align-items: baseline;
    font-size: 64rpx;
    color: #FF381B;
    font-weight: bold;
    z-index: 1;
    &-unit {
      margin-left: 6rpx;
      font-size: 24rpx;
      color: #5D3A0C;
    }
  }
}

.payment {
  width: 100%;
  position: fixed;
  left: 0;
  bottom: 0;
  z-index: 999;
  padding: 20rpx 0 12rpx;
  padding: 20rpx 0 calc(env(safe-area-inset-bottom) + 12rpx);
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  box-shadow: 0rpx -4rpx 12rpx 0rpx rgba(0,0,0,0.04);
  &-button {
    padding: 0 28rpx;
    &__btn {
      width: 100%;
      height: 84rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      color: #ffffff;
      font-weight: bold;
      background: linear-gradient(225deg,#00e7b3, #00b78e);
      border-radius: 42rpx;
      margin-bottom: 12rpx;
    }
  }
  &-tips {
    font-size: 22rpx;
    color: #939393;
    text-align: center;
    .active {
      color: #00C196;
    }
  }
}
</style>
