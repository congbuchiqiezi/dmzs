<template>
  <view class="exchange" :class="{ nonvip: !showVip }">
    <view v-if="showVip" class="exchange-header">
      <image class="exchange-header__icon" src="../../static/growth/coin_icon.png" />
      <view class="exchange-header__text">
        学币：{{ currencyInfo.studyCoinFloat }}
      </view>
      <view v-if="isHFSParent" class="exchange-header__button" @click="jumpVip({ type: 1 })">
        充学币
      </view>
    </view>
    <view class="exchange-list">
      <view v-for="(item, index) in ticketInfo" :key="index" class="exchange-list__item">
        <view class="content">
          <view class="content-info">
            <view class="content-info__icon">
              <view class="text">
                <text class="active">
                  {{ item.owningCount }}
                </text>
                <text class="unit">
                  张
                </text>
              </view>
              <image class="icon" src="../../static/growth/coupons_more.png" />
            </view>
            <view class="content-info__text">
              <view class="title">
                {{ item.name }}
              </view>
              <view v-if="showVip" class="time">
                学币 {{ item.studyCoinCostFloat }}
              </view>
            </view>
          </view>
          <view>
            <view v-if="item.owningCount > 0" class="content-btn" @click="exchangeService">
              立即使用
            </view>
            <view v-if="item.owningCount === 0 && showVip" class="content-btn" @click="coinBuy(item)">
              学币购买
            </view>
          </view>
        </view>
        <image class="bg" src="../../static/growth/coupons_bg.png" mode="widthFix" />
      </view>
    </view>
    <view v-if="!isMember && showVip" class="exchange-footer" @click="jumpVip">
      成为会员解锁所有特权
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" bg-color="transparent">
      <view class="exchange-popup">
        <view class="exchange-popup__title">
          温馨提示
        </view>
        <view class="exchange-popup__content">
          {{ popup.content }}
        </view>
        <view class="exchange-popup__btn">
          <view class="btn close" @click="closePopup">
            取消
          </view>
          <view v-if="popup.type === 'ticket'" class="btn confirm" @click="soldGood">
            去购买
          </view>
          <view v-if="popup.type === 'coin'" class="btn confirm" @click="jumpVip({ type: 1 })">
            去充值
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { isHFSParent, isHFSStudent, isMiniProgram } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      options: {},
      userInfo: {},
      currencyInfo: {},
      ticketInfo: {},
      popup: {
        show: false,
        mode: 'center',
        overlay: true,
        type: '',
        content: '',
      },
    }
  },
  computed: {
    isMember() {
      return this.userInfo.isMember || false
    },
    showVip() {
      if (isHFSStudent()) {
        return false
      }
      return true
    },
    isHFSParent() {
      return isHFSParent()
    },
  },
  onShow() {
    this.getCurrencyInfo()
    this.getTicket()
  },
  onLoad(options) {
    this.options = options
    this.userInfo = uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
  },
  methods: {
    // 使用功能券兑换服务
    async exchangeService() {
      // 2002（八卦报告券）、2003（成绩PK）、2005（班级穿越）、2006（模拟成绩）、 2013（联考报告）
      const { examId, virtualGoodCode } = this.options
      if (virtualGoodCode === '2006')
        return uni.redirectTo({ url: `/pages/examArena/simulationResult${uni.$u.queryParams({ ...this.options })}` })
      if (virtualGoodCode === '2002' || virtualGoodCode === '2013') {
        await uni.$http.post('/v2/point-mall/exchange/service', { params: { examId }, virtualGoodCode })
        return this.jumpPage(virtualGoodCode)
      }
      const eventChannel = this.getOpenerEventChannel()
      eventChannel.emit('exchangeTicketCallBack')
      if (virtualGoodCode !== '2002' && virtualGoodCode !== '2013')
        uni.navigateBack()
    },
    // 获取学币信息
    async getCurrencyInfo() {
      const res = await uni.$http.get('/v2/point-mall/currency-info', { custom: { loading: false, error: false } })
      this.currencyInfo = res.data || {}
    },
    // 获取优惠券信息
    async getTicket() {
      const { virtualGoodCode } = this.options
      const res = await uni.$http.get(`/v2/point-mall/sold-good/tickets?virtualGoodCode=${virtualGoodCode}`, { custom: { loading: false, error: false } })
      this.ticketInfo = res.data || {}
    },
    // 学币购买兑换券
    async soldGood() {
      const { studyCoinCostFloat, soldGood, specificationKey: specification } = this.popup
      const params = {
        number: 1,
        payThrough: 2,
        soldGood,
        specification,
      }
      await uni.$http.post('/v2/point-mall/exchange/sold-good', params)
      this.currencyInfo.studyCoinFloat -= studyCoinCostFloat
      this.getTicket()
      this.closePopup()
    },
    jumpVip(params = {}) {
      this.closePopup()
      const { type } = params
      const url = `/uni_modules/yjj-fe-uni-module/memberPages/member/member${type === 1 ? '?coin=coin' : ''}`
      // #ifdef H5
      if (isMiniProgram()) {
        return jWeixin.miniProgram.navigateTo({ url })
      }
      // #endif
      return uni.navigateTo({ url })
    },
    coinBuy({ name, studyCoinCostFloat = 0, soldGood, specificationKey }) {
      const { studyCoinFloat = 0 } = this.currencyInfo
      if (studyCoinFloat < studyCoinCostFloat) {
        return this.showPopup('coin', { content: '学币不足，是否去前往充值？' })
      }
      return this.showPopup('ticket', { content: `当前学币剩余：${studyCoinFloat}，是否花费${studyCoinCostFloat}学币购买${name}？`, studyCoinCostFloat, soldGood, specificationKey })
    },
    showPopup(type, params = {}) {
      this.popup = { ...this.popup, show: true, type, ...params }
    },
    closePopup() {
      this.popup.show = false
    },
    jumpPage(type) {
      const jumpMap = {
        2002: { url: '/pages/examArena/gossipReport', params: { ...this.options, gossipVisible: 1 } },
        2013: { url: '/pages/jointReport/jointReport', params: { ...this.options, liankaoVisible: 1 } },
      }
      const { url = '', params } = jumpMap[type] || {}
      uni.navigateTo({ url: `${url}${uni.$u.queryParams(params)}` })
    },
  },
}
</script>

<style lang="scss" scoped>
.exchange {
  width: 100%;
  min-height: 100vh;
  background: #f6f6f6;
  padding-bottom: 40rpx;
  &-header {
    position: sticky;
    top: 0;
    left: 0;
    height: 100rpx;
    padding: 0 28rpx;
    display: flex;
    align-items: center;
    border-bottom: 1rpx solid #e6e6e6;
    background: #ffffff;
    margin-bottom: 30rpx;
    z-index: 1;
    &__icon {
      width: 28rpx;
      height: 28rpx;
      margin-right: 10rpx;
    }
    &__text {
      flex: 1;
      font-size: 28rpx;
      color: #333333;
    }
    &__button {
      width: 140rpx;
      height: 56rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26rpx;
      font-weight: 500;
      color: #ffffff;
      background: linear-gradient(225deg,#00e7b3, #00b78e);
      border-radius: 28rpx;
    }
  }
  &-list {
    padding: 0 28rpx;
    &__item {
      position: relative;
      width: 100%;
      height: 154rpx;
      padding: 0 20rpx;
      margin-bottom: 24rpx;
      .content {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        z-index: 1;
        &-info {
          display: flex;
          align-items: center;
          flex: 1;
          &__icon {
            position: relative;
            width: 110rpx;
            height: 118rpx;
            .text {
              position: relative;
              display: flex;
              align-items: center;
              justify-content: center;
              width: 100%;
              height: 100%;
              font-size: 22rpx;
              color: #00C196;
              padding-top: 18rpx;
              z-index: 1;
              .active {
                font-size: 52rpx;
                font-weight: bold;
                margin-right: 4rpx;
              }
              .unit {
                margin-top: 15rpx;
              }
            }
            .icon {
              width: 100%;
              height: 100%;
              position: absolute;
              left: 0;
              top: 0;
            }
          }
          &__text {
            display: flex;
            flex-direction: column;
            justify-content: center;
            margin-left: 18rpx;
            .title {
              font-size: 30rpx;
              font-weight: bold;
              color: #333333;
              margin-bottom: 12rpx;
            }
            .time {
              font-size: 26rpx;
              color: #939393;
            }
          }
        }
        &-btn {
          width: 168rpx;
          height: 58rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24rpx;
          font-weight: 500;
          color: #ffffff;
          margin-left: 20rpx;
          background: linear-gradient(225deg,#00e7b3, #00b78e);
          border-radius: 30rpx;
          &.active {
            background: linear-gradient(225deg, rgba(255,199,73,0.3), rgba(255,186,29,0.3));
          }
        }
      }
      .bg {
        width: 100%;
        position: absolute;
        left: 0;
        top: 0;
      }
    }
  }
  &-describe{
    width: 100%;
    text-align: center;
    font-size: 32rpx;
    color: #939393;
  }
  &-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100rpx;
    background: #fff;
    font-size: 34rpx;
    color: #00C196;
  }
  &-popup {
    position: relative;
    width: 600rpx;
    background: #ffffff;
    border-radius: 60rpx;
    padding: 48rpx;
    text-align: center;
    &__title {
      font-size: 36rpx;
      font-weight: bold;
      color: #333333;
      margin-bottom: 32rpx;
    }
    &__content {
      font-size: 30rpx;
      color: #333333;
      margin-bottom: 62rpx;
    }
    &__btn {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      z-index: 1;
      .btn {
        width: 236rpx;
        height: 72rpx;
        font-size: 32rpx;
        font-weight: 500;
        border-radius: 38rpx;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .close {
        color: #939393;
        border: 2rpx solid #939393;
      }
      .confirm {
        color: #ffffff;
        background: linear-gradient(225deg,#00e7b3, #00b78e);
      }
    }
    &__close {
      position: absolute;
      top: 45rpx;
      right: 35rpx;
      z-index: 1;
    }
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      width: 252rpx;
      height: 166rpx;
      opacity: 0.08;
      background: #67fffe;
      border-radius: 50%;
      filter: blur(100rpx);
    }
    &::after {
      content: '';
      position: absolute;
      right: 0;
      top: 0;
      width: 302rpx;
      height: 316rpx;
      opacity: 0.1;
      background: #00C196;
      border-radius: 50%;
      filter: blur(100rpx);
    }
  }
  &.nonvip {
    padding-top: 30rpx;
  }
}
</style>
