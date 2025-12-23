<template>
  <view class="me">
    <view class="me-user">
      <view class="user-info" @click="goPage">
        <view class="user-info__left">
          <image class="user-info__avatar" src="../../static/home/mine_img_avatar_default.png" />
          <view v-if="isLogin" class="user-info__name">
            <template v-if="hasStudent">
              <view class="name">
                {{ studentInfo.studentName }}
              </view>
            </template>
            <template v-else>
              <view class="name">
                暂未绑定学生
              </view>
            </template>
          </view>
          <view v-else class="user-info__name">
            <view class="name">
              请点击登录
            </view>
          </view>
        </view>
        <view v-if="userInfo.roleType === 4" class="user-info__change">
          <view>添加/切换</view>
        </view>
        <image v-if="userInfo.roleType === 3" class="more" src="../../static/me/mine_icon_more.png" />
      </view>
      <view class="member" @click="clickVip">
        <view v-if="userInfo.isMember" class="member-item">
          <view class="member-item__name">
            <image class="text" src="../../static/home/mine_header_vip.png" />
            <view class="time">
              {{ $u.timeFormat(paymentInfo.lastMemberEnd, 'yyyy-mm-dd') }}到期
            </view>
          </view>
          <view class="member-item__button">
            <view class="open">
              去续费
            </view>
          </view>
        </view>
        <view v-else class="member-item">
          <view class="member-item__name">
            <image class="text" src="../../static/home/mine_header_vip.png" />
            <view class="time">
              开通VIP，解锁好分宝会员专属28项权益
            </view>
          </view>
          <view class="member-item__button">
            <view class="open">
              立即开通
            </view>
          </view>
        </view>
      </view>
    </view>
    <!-- <view class="me-ad" v-if="adsList.length">
      <adSwiper height="110rpx" :list="adsList" key-name="picUrl"></adSwiper>
    </view>
    <view class="grid">
      <u-grid :border="false" col="3">
        <u-grid-item v-for="(item, index) in gridList" :key="index" @click="gridClick(item)">
          <image class="grid-icon" :style="{width: item.style.width, height: item.style.height}" :src="item.icon"></image>
          <text class="grid-text">{{ item.name }}</text>
        </u-grid-item>
      </u-grid>
    </view> -->
    <u-gap height="6rpx" bg-color="#f6f6f6" />
    <u-cell-group :border="false">
      <u-cell icon="/static/me/mine_icon_order.png" :icon-style="iconStyle" :title-style="titleStyle" size="large" title="我的订单" is-link @click="toOrder" />
      <u-cell icon="/static/me/mine_icon_bind.png" :icon-style="iconStyle" :title-style="titleStyle" size="large" title="绑定设备" is-link @click="bindDevice" />
      <u-cell icon="/static/me/mine_icon_khfw.png" :icon-style="iconStyle" :title-style="titleStyle" size="large" title="客户服务" is-link @click="openCustomerServiceChat" />
      <u-cell icon="/static/me/mine_icon_sz.png" :icon-style="iconStyle" :title-style="titleStyle" size="large" title="设置" is-link @click="toSetting" />
    </u-cell-group>
  </view>
</template>

<script>
// import adSwiper from '../../components/adSwiper.vue';
import { isMiniProgram } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  // components: { adSwiper },
  data() {
    return {
      options: {},
      userInfo: {},
      paymentInfo: {},
      iconStyle: {
        width: '36rpx',
        height: '36rpx',
        marginRight: '20rpx',
      },
      titleStyle: {
        fontSize: '30rpx',
        color: '#333333',
      },
      gridList: [
        {
          name: '我的订单',
          icon: require('../../static/me/order.png'),
          style: {
            width: '46rpx',
            height: '53rpx',
          },
          mode: 2,
          url: '/uni_modules/yjj-fe-uni-module/memberPages/member/orderList',
        },
        {
          name: '关注公众号',
          icon: require('../../static/me/weixin.png'),
          style: {
            width: '70rpx',
            height: '57rpx',
          },
          mode: 1,
          url: 'https://mp.weixin.qq.com/s/MhtTaKmxQa44MQNR7X4Iyw',
        },
        {
          name: '我的卡券',
          icon: require('../../static/me/coupon_icon.png'),
          style: {
            width: '70rpx',
            height: '57rpx',
          },
          mode: 4,
          url: '/pages/coupons/index',
        },
      ],
      adsList: [], // 广告列表
    }
  },
  computed: {
    isLogin() {
      return !!this.userInfo.userId
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    hasStudent() {
      return this.userInfo.linkedStudent && (this.userInfo.linkedStudent.isVirtual === 2)
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  async onLoad(options) {
    this.options = options
    this.userInfo = uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    // this.getAdvert();
    this.isLogin && await this.getPaymentInfo()
  },
  methods: {
    goPage() {
      if (!this.isLogin) {
        return this.navigateTo({ url: feConfig.login })
      }
      if (!this.hasStudent) {
        return this.navigateTo({
          url: '/pages/me/bindStudent',
        })
      }
      return this.navigateTo({
        url: '/pages/me/studentInfo',
      })
    },
    gridClick(item) {
      const jumpMap = {
        1: () => {
          return uni.navigateTo({ url: `/pages/webview/webview?url=${encodeURIComponent(item.url)}` })
        },
        2: () => {
          if (!this.isLogin) {
            return uni.navigateTo({ url: feConfig.login })
          }
          return uni.navigateTo({ url: item.url })
        },
        3: () => {
          return uni.navigateToMiniProgram({
            appId: item.app_id,
            path: item.url,
          })
        },
        4: () => {
          if (!this.isLogin) {
            return uni.navigateTo({ url: feConfig.login })
          }
          return uni.navigateTo({ url: `/pages/browser/browser?url=${encodeURIComponent(`${feConfig.mobileUrl}${item.url}`)}` })
        },
      }
      return jumpMap[item.mode]()
    },
    clickVip() {
      if (!this.isLogin) {
        return this.navigateTo({ url: feConfig.login })
      }
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      // #endif
      return this.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
    toOrder() {
      if (!this.isLogin) {
        return this.navigateTo({ url: feConfig.login })
      }
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/orderList' })
      }
      // #endif
      return this.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/orderList' })
    },
    bindDevice() {
      if (!this.isLogin) {
        return this.navigateTo({ url: feConfig.login })
      }
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/pages/wechat/scanCode' })
      }
      // #endif
      return uni.$u.toast('暂不支持绑定设备')
    },
    toSetting() {
      if (!this.isLogin) {
        return this.navigateTo({ url: feConfig.login })
      }
      this.navigateTo({
        url: '/pages/me/setting',
      })
    },
    openCustomerServiceChat() {
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/pages/wechat/wechatService' })
      }
      // #endif
      window.open(feConfig.customerServiceLink)
    },
    async getPaymentInfo() {
      if (!this.hasStudent)
        return
      const res = await uni.$http.get('/v2/user-center/payment-info')
      this.paymentInfo = res.data || {}
    },
    // 获取智能营销广告
    getAdvert() {
      const { grade, schoolId: schoolid } = this.studentInfo
      const { userId: userid, userTag } = this.userInfo
      const url = `${feConfig.api.znyx}/api/ads/user/plan/list-v2`
      const params = {
        grade,
        project_id: feConfig.bannerProjectId,
        schoolid,
        slot_id: feConfig.myBannerSlotId,
        user_tag: userTag,
        userid,
      }
      uni.$http.get(url, { params }).then((res) => {
        this.adsList = res.data
      })
    },
    navigateTo(params) {
      // #ifdef H5
      if (this.isMiniProgram) {
        const path = encodeURIComponent(`${window.location.origin}${params.url}`)
        return jWeixin.miniProgram.navigateTo({ url: `/pages/browser/browser?url=${path}` })
      }
      // #endif
      return uni.navigateTo(params)
    },
  },
}
</script>

<style lang="scss" scoped>
.me {
  min-height: 100vh;
  background: #FFFFFF;
  &-user {
    padding-top: 30rpx;
  }
  &-ad {
    padding: 14rpx 30rpx 0;
  }
  .user-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 52rpx;
    padding: 0 30rpx;
    &__left {
      display: flex;
      align-items: center;
    }
    &__avatar {
      width: 88rpx;
      height: 88rpx;
      border-radius: 50%;
      flex-shrink: 0;
    }
    &__name {
      display: flex;
      align-items: center;
      margin-left: 24rpx;
      .name {
        color: #333333;
        font-size: 32rpx;
        font-weight: 600;
        .student {
          font-size: 24rpx;
          font-weight: 400;
          display: flex;
          align-items: center;
        }
      }
      .vip {
        width: 36rpx;
        height: 31rpx;
        margin-left: 10rpx;
        &.small {
          width: 25rpx;
          height: 24rpx;
        }
      }
    }
    .user-info__change {
      font-size: 24rpx;
      color: #00C196;
      width: 140rpx;
      height: 48rpx;
      background: #e5fff9;
      border-radius: 38rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .more {
      width: 21rpx;
      height: 21rpx;
    }
  }
  .member {
    margin: 20rpx 36rpx;
    height: 148rpx;
    background: url('../../static/home/mine_header_bg.png') no-repeat;
    background-size: 100% 100%;
    display: flex;
    align-items: center;
    padding:0 24rpx 0 36rpx; ;
    &-item {
      display: flex;
      width: 100%;
      align-items: center;
      justify-content: space-between;
      &__name {
        display: flex;
        flex-direction: column;
        justify-content: center;
        .text {
          width: 224rpx;
          height: 32rpx;
          padding-bottom: 12rpx;
        }
        .time {
          opacity: 0.7;
          font-size: 26rpx;
          color: #007a5f;
          line-height: 36rpx;
        }
      }
      &__button {
        font-size: 26rpx;
        margin-left: 5rpx;
        color: #644428;
        display: flex;
        align-items: center;
        .open {
          font-size: 26rpx;
          color: #FFFFFF;
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 54rpx;
          padding: 0 20rpx;
          background: linear-gradient(225deg,#00e7b3, #00b78e);
          border-radius: 36rpx;
        }
        .more {
          width: 21rpx;
          height: 21rpx;
          margin-left: 6rpx;
        }
      }
    }
  }
  .grid {
    padding: 40rpx 0;
    &-icon {
      margin-bottom: 10rpx;
    }
    &-text {
      font-size: 28rpx;
      color: #333333;
    }
  }
}
</style>
