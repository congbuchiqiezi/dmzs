<template>
  <view v-if="!hiddenPay" class="interactive">
    <view class="interactive-info">
      <view class="interactive-info__user">
        <image class="avatar" :src="avatar" />
        <view class="text">
          <view class="text-name">
            <text>HI～{{ studentInfo.studentName }}同学</text>
            <image v-if="isVip" class="text-name__vip" :src="`${resourceUrl}vip.png`" />
          </view>
          <view class="text-tips">
            <text v-if="isVip">
              {{ $u.timeFormat(paymentInfo.lastMemberEnd, 'yyyy-mm-dd') }} 到期
            </text>
            <text v-else>
              开通VIP 尊享<text class="active">
                28项
              </text>会员权益
            </text>
          </view>
        </view>
      </view>
      <view class="interactive-info__select" :class="{ more: selectStyle === 'more' }">
        <scroll-view class="select-scroll" :scroll-x="selectStyle === 'more'" :scroll-left="scrollLeft" scroll-with-animation @scroll="handleScroll">
          <view v-for="(item, index) in memberships" :id="`goods-${item.no}`" :key="index" class="select-scroll__item" :class="[selectStyle, { active: currentGoods.no === item.no }]" @click="changeGoods(item)">
            <view class="name">
              {{ item.name }}
            </view>
            <view class="price" :class="{ active: !isReview && item.promotionText }">
              <view class="price-cost">
                {{ isReview ? item.iapCost : item.cost }}<text class="active">
                  元
                </text><view v-if="item.discount && currentGoods.no === item.no" class="price-cost__discount">
                  {{ item.discount }}
                </view>
              </view>
              <view v-if="!isReview && item.dayPrice" class="price-day">
                <text v-if="item.line">
                  原价：
                </text><text :class="{ through: item.line }">
                  {{ item.dayPrice }}
                </text>
              </view>
            </view>
            <view v-if="!isReview && item.promotionTop" class="tag">
              {{ item.promotionTop }}
            </view>
            <view v-if="!isReview && item.promotionText" class="tip">
              {{ item.promotionText }}
            </view>
            <image v-if="currentGoods.no === item.no" class="icon" :src="`${resourceUrl}crown.png`" />
          </view>
        </scroll-view>
      </view>
    </view>
    <slot name="select">
      <view v-if="!isReview" class="interactive-select">
        <view v-if="studyCoinFloat" class="interactive-select__item" @click="studyCoinClick">
          <image class="icon" :src="`${resourceUrl}coin.png`" />
          <view class="title">
            学币余额：{{ studyCoinFloat }}
          </view>
          <view v-if="goodsCoin" class="tips">
            可抵扣{{ goodsCoin }}元
          </view>
          <image class="selected" :src="useStudyCoin ? `${resourceUrl}select_rect_active.png` : `${resourceUrl}select_rect.png`" />
        </view>
        <view v-if="couponList.length" class="interactive-select__item" @click="couponClick">
          <image class="icon" :src="`${resourceUrl}ticket.png`" />
          <view class="title">
            使用优惠券
          </view>
          <view v-if="discount" class="tips num discount">
            已优惠 {{ discount }} 元
          </view>
          <view v-else class="tips num">
            {{ couponList.length }} 张
          </view>
          <u-icon name="arrow-right" size="24rpx" color="#939393" :custom-style="{ marginLeft: '3rpx' }" />
        </view>
      </view>
    </slot>
    <view v-if="!isReview" class="interactive-select pay">
      <view v-for="(item, index) in payWayList" :key="index" class="interactive-select__item" @click="changePayThrough(item)">
        <image class="icon" :class="{ wechat: item.title === '微信支付' }" :src="`${resourceUrl}${payIcon[item.title]}`" />
        <view class="title">
          {{ item.title }}
        </view>
        <image class="selected round" :src="payThrough === item.payThrough ? `${resourceUrl}select_round_active.png` : `${resourceUrl}select_round.png`" />
      </view>
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" :overlay-style="popup.overlayStyle" bg-color="transparent">
      <view class="interactive-popup">
        <view class="interactive-popup__title">
          <view class="cancel" @click="cancelCoupon">
            取消
          </view>
          <view class="title">
            使用优惠券
          </view>
          <view class="confirm" @click="confirmCoupon">
            确定
          </view>
        </view>
        <scroll-view class="interactive-popup__list" scroll-y="true">
          <view v-for="(item, index) in couponList" :key="index" class="coupon-item" @click="changeCoupon(item)">
            <view class="coupon-item__content">
              <view class="count">
                <text>
                  {{ item.discountValue }}<text class="active">
                    元
                  </text>
                </text>
              </view>
              <view class="info">
                <view class="info-text">
                  <view class="info-text__title">
                    {{ item.goodName }}优惠券
                  </view>
                  <view class="info-text__time">
                    有效期：{{ $u.timeFormat(item.availableStartTime, 'yyyy.mm.dd') }}——{{ $u.timeFormat(item.expireTime, 'yyyy.mm.dd') }}
                  </view>
                </view>
                <image class="info-select" :src="popup.coupon.couponId === item.couponId ? `${resourceUrl}select_fill_active.png` : `${resourceUrl}select_fill.png`" mode="widthFix" />
              </view>
            </view>
            <image class="coupon-item__bg" :src="`${resourceUrl}ticket_bg.png`" mode="widthFix" />
          </view>
        </scroll-view>
      </view>
    </u-popup>
    <Payment ref="payment" :unpaid="isUnpaid" @success="paymentSuccess" @cancel="paymentCancel" @fail="paymentFail">
      <view class="payment">
        <slot name="payment">
          <view class="payment-button" @click="paymentVIP">
            <view class="payment-button__btn">
              <view>
                立即支付 {{ realPrice }} 元<text v-if="realDiscount > 0" class="discount">
                  已减 {{ realDiscount }} 元
                </text>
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
import { payThroughEnum, payThroughList } from '../util.js'
import { isHFSApp, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { Payment },
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/member/`,
      paymentInfo: {},
      goodsList: {},
      couponList: [],
      currentGoods: {},
      scrollLeft: 0,
      prevDistance: 0,
      useStudyCoin: false,
      currentCoupon: {},
      payThrough: null,
      orderDetail: {},
      payIcon: {
        微信支付: 'wechat_pay.png',
        支付宝: 'alipay.png',
      },
      popup: {
        show: false,
        mode: 'bottom',
        overlay: true,
        overlayStyle: {
          background: 'rgba(0, 0, 0, 0.7)',
        },
        coupon: {},
      },
    }
  },
  computed: {
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    avatar() {
      return this.userInfo.avatar || `${this.resourceUrl}avatar.png`
    },
    myClassGroup() {
      return this.userInfo.myClassGroup || ''
    },
    isVip() {
      const { isMember = false } = (this.paymentInfo.isMember && this.paymentInfo) || this.userInfo
      return isMember
    },
    hiddenPay() {
      const { hiddenPay = false } = this.goodsList || {}
      return hiddenPay
    },
    memberships() {
      const { memberships = [] } = this.goodsList || {}
      if (this.isReview && memberships.length > 1)
        return memberships.filter(v => v.no === '1001')
      return memberships
    },
    selectStyle() {
      const styles = ['one', 'two', 'three', 'more']
      return styles[Math.min(this.memberships.length - 1, 3)]
    },
    screenHalfWidth() {
      return uni.$u.sys().windowWidth / 2
    },
    studyCoinFloat() {
      return this.paymentInfo.studyCoinFloat || 0
    },
    discount() {
      return this.currentCoupon.discountValue || 0
    },
    discountPrice() {
      return this.currentGoods[this.isReview ? 'iapCost' : 'cost'] - this.discount
    },
    goodsCoin() {
      return Math.min(this.discountPrice, this.studyCoinFloat)
    },
    realPrice() {
      return this.useStudyCoin ? this.discountPrice - this.goodsCoin : this.discountPrice
    },
    realDiscount() {
      return this.useStudyCoin ? this.discount + this.goodsCoin : this.discount
    },
    prefix() {
      let prefix = '/v1/be-proxy'
      // #ifdef H5
      prefix = feConfig.api.hfs || ''
      // #endif
      return prefix
    },
    isReview() {
      // #ifdef H5
      return +this.$route.query.isReview
      // #endif
    },
    isUnpaid() {
      return !!this.orderDetail.id
    },
    payWayList() {
      return payThroughList()
    },
  },
  methods: {
    async init() {
      await this.getPaymentInfo()
      await this.getGoodsList()
      if (this.hiddenPay)
        return this.shieldPay()
      const goods = this.memberships[this.memberships.length > 2 ? 1 : 0] || {}
      this.changeGoods(goods)
      const payWay = this.isReview ? payThroughEnum.IOSIAP : this.payWayList[0]
      this.changePayThrough(payWay || {})
    },
    async unpaid(orderDetail) {
      this.orderDetail = orderDetail
      await this.getPaymentInfo()
      const { good = {}, payThrough } = this.orderDetail || {}
      this.goodsList = { memberships: [good] }
      this.changeGoods(good)
      const payWay = this.payWayList.find(v => v.payThrough === payThrough) || this.payWayList[0]
      this.changePayThrough(payWay || {})
    },
    // 获取支付信息
    async getPaymentInfo() {
      const res = await uni.$http.get(`${this.prefix}/v2/user-center/payment-info`)
      this.paymentInfo = res.data || {}
    },
    // 获取商品列表
    async getGoodsList() {
      const res = await uni.$http.get(`${this.prefix}/v2/payments/goods-list-hfb`)
      this.goodsList = res.data || {}
    },
    // 获取优惠券
    async getCouponList(no) {
      const res = await uni.$http.get(`${this.prefix}/v2/payments/coupons/receives?goodNo=${no}&goodType=1&useStatus=1`, {}, { custom: { loading: false, error: false } })
      this.couponList = (res.data || []).filter(v => v.goodNo === no)
      this.currentCoupon = this.couponList[0] || {}
    },
    shieldPay() {
      return uni.showModal({
        title: '温馨提示',
        content: '暂不支持使用该功能',
        showCancel: false,
        confirmText: '知道了',
        confirmColor: '#ffba1d',
        success: (res) => {
          if (res.confirm) {
            // #ifdef H5
            if (isHFSApp()) {
              return nativeBridge.callHandler('goBack', 'goBack')
            }
            // #endif
            return uni.navigateBack()
          }
        },
      })
    },
    changeGoods(item) {
      if (this.currentGoods.no === item.no)
        return
      this.couponList = []
      this.currentCoupon = {}
      this.currentGoods = item
      !this.isReview && !this.isUnpaid && item.useConpon && this.getCouponList(item.no)
      this.setScrollLeft(item.no)
    },
    handleScroll(e) {
      const distance = e.detail.scrollLeft
      this.prevDistance = distance
    },
    setScrollLeft(no) {
      const query = uni.createSelectorQuery().in(this)
      query.select(`#goods-${no}`).boundingClientRect((rect) => {
        if (!rect)
          return
        const subHalfWidth = rect.width / 2
        const needScroll = rect.left - this.screenHalfWidth + subHalfWidth
        this.scrollLeft = needScroll + this.prevDistance
      }).exec()
    },
    studyCoinClick() {
      this.useStudyCoin = !this.useStudyCoin
    },
    couponClick() {
      this.popup.coupon = this.currentCoupon
      this.popup.show = true
    },
    confirmCoupon() {
      const { coupon } = this.popup
      this.currentCoupon = coupon
      this.cancelCoupon()
    },
    cancelCoupon() {
      this.popup.coupon = {}
      this.popup.show = false
    },
    changeCoupon(item) {
      const { coupon = {} } = this.popup
      if (coupon.couponId === item.couponId)
        return
      this.popup.coupon = item
    },
    changePayThrough({ payThrough = null }) {
      if (this.payThrough === payThrough)
        return
      this.payThrough = payThrough
    },
    paymentVIP() {
      if (this.userInfo.phoneNumber === '16638820629')
        return uni.$u.toast('请前往APP购买')
      const params = this.isUnpaid
        ? {
            id: this.orderDetail.id,
            payThrough: this.payThrough,
          }
        : {
            couponId: this.currentCoupon.couponId,
            goodNo: this.currentGoods.no,
            goodType: 100,
            payThrough: this.payThrough,
            studyCoinCount: 0,
            useStudyCoin: this.useStudyCoin ? 1 : 3,
          }
      this.$refs.payment.paymentVIP(params)
    },
    paymentSuccess() {
      if (this.myClassGroup) {
        const url = `${this.myClassGroup}&position=2`
        // #ifdef MP-WEIXIN
        uni.reLaunch({ url })
        // #endif
        // #ifdef H5
        window.location.reload()
        nativeBridge.callHandler('adJump', JSON.stringify({ mode: 4, target: 'gh_dad0a8e4dc1c', data: { path: url } }))
        // #endif
        return
      }
      // #ifdef MP-WEIXIN
      uni.reLaunch({ url: '/pages/index/index?type=change' })
      // #endif
      // #ifdef H5
      window.location.reload()
      nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 78 }))
      // #endif
    },
    paymentCancel(paymentId) {
      if (this.isReview || this.isUnpaid)
        return
      return uni.redirectTo({ url: `/uni_modules/yjj-fe-uni-module/memberPages/member/unpaid?id=${paymentId}` })
    },
    paymentFail(err) {
      return uni.$u.toast(err.errMsg || err)
    },
    openProtocol() {
      let url = '/pages/agreement/index'
      // #ifdef MP-WEIXIN
      url = `/pages/webview/webview?url=${encodeURIComponent(`${feConfig.mobileUrl}${url}`)}`
      // #endif
      // #ifdef H5
      if (isHFSApp()) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 1, target: `${window.location.origin}${url}` }))
      }
      // #endif
      return uni.navigateTo({ url })
    },
  },
}
</script>

<style lang="scss" scoped>
.interactive {
  &-info {
    background: #ffffff;
    border-radius: 0 0 24rpx 24rpx;
    margin-bottom: 24rpx;
    padding: 40rpx 0 32rpx;
    &__user {
      display: flex;
      align-items: center;
      padding: 0 28rpx;
      .avatar {
        width: 80rpx;
        height: 80rpx;
        margin-right: 16rpx;
      }
      .text {
        &-name {
          display: flex;
          align-items: center;
          color: #333333;
          font-size: 30rpx;
          font-weight: bold;
          margin-bottom: 2rpx;
          &__vip {
            width: 90rpx;
            height: 34rpx;
            margin-left: 13rpx;
            flex-shrink: 0;
          }
        }
        &-tips {
          font-size: 24rpx;
          color: #939393;
          .active {
            color: #FF2A2A;
          }
        }
      }
    }
    &__select {
      padding: 0 28rpx;
      &.more {
        padding: 0;
      }
      .select-scroll {
        width: 100%;
        white-space: nowrap;
        &__item {
          position: relative;
          display: inline-flex;
          align-items: center;
          flex-direction: column;
          height: 236rpx;
          padding-top: 40rpx;
          margin-top: 58rpx;
          background: #F9FFFE;
          border: 2rpx solid #C5EFE5;
          border-radius: 22rpx;
          transition: width 0.1s;
          .name {
            color: #333333;
            font-size: 26rpx;
            font-weight: bold;
          }
          .price {
            z-index: 1;
            &-cost {
              color: #ff381b;
              font-size: 56rpx;
              font-weight: Bold;
              position: relative;
              .active {
                font-size: 24rpx;
                color: #005542;
                margin-left: 4rpx;
              }
              &__discount {
                position: absolute;
                top: 0;
                right: 0;
                transform: translateX(90%);
                background: rgba(255,0,0,0.10);
                border-radius: 6rpx;
                padding: 2rpx 8rpx;
                font-size: 18rpx;
                color: #ff0000;
              }
            }
            &-day {
              color: #005542;
              opacity: 0.7;
              font-size: 22rpx;
              text-align: center;
              .through {
                text-decoration: line-through;
              }
            }
          }
          .tag {
            position: absolute;
            top: -18rpx;
            left: -2rpx;
            height: 42rpx;
            font-size: 24rpx;
            color: #6C4600;
            font-weight: 500;
            display: flex;
            align-items: center;
            background: linear-gradient(225deg,#ffd90e, #ffd20c);
            border-radius: 36rpx 2rpx 36rpx 2rpx;
            padding: 0 24rpx;
            z-index: 1;
          }
          .tip {
            position: absolute;
            left: 0;
            bottom: 0;
            width: 100%;
            height: 40rpx;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #00C196;
            font-size: 18rpx;
            background: #E0FFF8;
            border-radius: 0 0 20rpx 20rpx;
            z-index: 1;
          }
          .icon {
            position: absolute;
            right: 0;
            bottom: 0;
            width: 116rpx;
            height: 102rpx;
          }
          &.one {
            width: 100%;
            height: 156rpx;
            flex-direction: row;
            padding: 0 0 0 62rpx;
            margin-top: 76rpx;
            &.active {
              background: linear-gradient(201deg,#c4fff2, #eefffb 37%);
              border: 2rpx solid #00c196;
            }
            .name {
              font-size: 32rpx;
              margin-right: 84rpx;
            }
            .price {
              display: flex;
              align-items: baseline;
              &.active {
                margin-top: -30rpx;
              }
              &-cost {
                .active {
                  color: #ff381b;
                }
              }
              &-day {
                height: 32rpx;
                color: #f59a00;
                padding: 0 6rpx;
                background: #d7fff6;
                border-radius: 8rpx;
                margin-left: 12rpx;
              }
            }
            .tip {
              left: 274rpx;
              bottom: 30rpx;
              color: #005542 !important;
              font-size: 24rpx;
              width: auto;
              height: auto;
              background: none !important;
            }
            .icon {
              width: 148rpx;
              height: 122rpx;
            }
          }
          &.two {
            width: 286rpx;
            margin-right: 24rpx;
            &.active {
              width: 384rpx;
            }
          }
          &.three {
            width: 204rpx;
            margin-right: 16rpx;
            &.active {
              width: 252rpx;
            }
          }
          &.more {
            width: 204rpx;
            margin-right: 16rpx;
            &.active {
              width: 240rpx;
            }
            &:first-child {
              margin-left: 28rpx;
            }
            &:last-child {
              margin-right: 28rpx;
            }
          }
          &.active {
            background: linear-gradient(201deg,#c4fff2, #eefffb 37%);
            border: 2rpx solid #00c196;
            .name {
              color: #005542;
            }
            .price {
              &-day {
                color: #005542;
                opacity: 1;
              }
            }
            .tip {
              color: #FFFFFF;
              background: linear-gradient(225deg,#00e7b3, #00b78e);
            }
          }
          &:last-child {
            margin-right: 0;
          }
        }
      }
    }
  }
  &-select {
    background: #ffffff;
    border-radius: 24rpx;
    padding: 0 28rpx;
    margin-bottom: 8rpx;
    &.pay {
      margin-bottom: 24rpx;
    }
    &__item {
      height: 96rpx;
      display: flex;
      align-items: center;
      &:nth-child(2) {
        border-top: 1rpx solid #e6e6e6;
      }
      .icon {
        width: 36rpx;
        height: 36rpx;
        margin-right: 16rpx;
        &.wechat {
          width: 38rpx;
          height: 32rpx;
          margin-right: 14rpx;
        }
      }
      .title {
        font-size: 28rpx;
        color: #333333;
        margin-right: 12rpx;
      }
      .tips {
        font-size: 24rpx;
        color: #939393;
        &.num {
          margin-left: auto;
        }
        &.discount {
          color: #ff3737;
        }
      }
      .selected {
        width: 36rpx;
        height: 36rpx;
        margin-left: auto;
        &.round {
          width: 38rpx;
          height: 38rpx;
        }
      }
    }
  }
  &-popup {
    width: 100%;
    height: 728rpx;
    background: #ffffff;
    padding: 28rpx 0;
    border-radius: 24rpx 24rpx 0 0;
    &__title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 30rpx;
      padding: 0 32rpx;
      margin-bottom: 48rpx;
      .cancel {
        color: #939393;
      }
      .title {
        font-size: 32rpx;
        color: #333333;
        font-weight: bold;
      }
      .confirm {
        color: #ffb100;
      }
    }
    &__list {
      height: 580rpx;
      padding: 0 28rpx;
      .coupon-item {
        width: calc(100vw - 56rpx);
        position: relative;
        margin-bottom: 24rpx;
        &__content {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          z-index: 1;
          .count {
            width: 150rpx;
            height: 100%;
            font-size: 52rpx;
            color: #ff0000;
            font-weight: bold;
            display: flex;
            align-items: center;
            justify-content: center;
            .active {
              font-size: 24rpx;
              font-weight: normal;
            }
          }
          .info {
            flex: 1;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 34rpx;
            &-text {
              &__title {
                font-size: 28rpx;
                font-weight: bold;
                color: #333333;
                margin-bottom: 6rpx;
              }
              &__time {
                color: #939393;
                font-size: 24rpx;
              }
            }
            &-select {
              width: 40rpx;
              height: 40rpx;
            }
          }
        }
        &__bg {
          width: 100%;
        }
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
        .discount {
          font-size: 24rpx;
          font-weight: normal;
          margin-left: 10rpx;
        }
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
}
</style>
