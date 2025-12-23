<template>
  <view class="arena" :style="{ paddingBottom: showVip && config.parentPay === 2 && !isMember ? '300rpx' : '20rpx' }">
    <!-- #if MP-WEIXIN -->
    <u-navbar title="考试竞技场" auto-back placeholder :title-style="{ color: '#333333', fontSize: '16px', fontWeight: 'bold' }" />
    <!-- #endif -->
    <view class="type">
      <view class="type-list">
        <template v-for="(item, index) in typeList">
          <view v-if="config[item.type] === 2" :key="index" class="type-list__item" @click="handleClick(item)">
            <image class="icon" :src="item.icon" />
            <view class="text">
              {{ item.text }}
            </view>
          </view>
        </template>
      </view>
      <view class="type-tips">
        <image class="type-tips__title" src="../static/academicReport/shuoming.png" />
        <image class="type-tips__icon" src="../static/academicReport/shuoming_icon.png" />
        <view class="type-tips__text">
          考试竞技场利用多维度考试数据，提供有用有趣的考试信息帮助学生或家长更加全面的了解学习情况。但是该模块数据有一定敏感性，会因为教育部门或学校隐私相关需求而调整的风险。
        </view>
      </view>
    </view>
    <view class="study">
      <view class="study-title">
        我的功能券
      </view>
      <view class="study-coin">
        <view class="study-coin__num">
          学币剩余:{{ studyCoin }}
        </view>
        <view v-if="showVip && config.parentPay === 2" class="study-coin__buy" @click="handleBuyCoin">
          充学币
          <u-icon class="icon" name="arrow-right" size="22rpx" color="#00C196" bold />
        </view>
      </view>
    </view>
    <view class="list">
      <template v-for="(item, index) in list">
        <view v-if="config[item.type] === 2" :key="index" class="list-item" @click="handleItem(item)">
          <image class="list-item__bg" src="../static/academicReport/ticket_bg.png" mode="widthFix" />
          <view class="list-item__left">
            <view class="ticket">
              <view v-if="isMember && item.free" class="free">
                免费
              </view>
              <view v-else class="content">
                <view class="remain">
                  {{ item.owningCount }}<text class="unit">
                    张
                  </text>
                </view>
                <view class="name">
                  兑换券
                </view>
              </view>
              <image class="bg" :src="item.bg" />
            </view>
            <view class="message">
              <view class="title">
                {{ item.name }}
              </view>
              <view class="count">
                <text v-if="item.free">
                  会员免费使用
                </text>
                <template v-if="!item.free && isMember">
                  <text v-if="item.leftFreeChance">
                    今日剩余免费次数: {{ item.leftFreeChance }}
                  </text>
                  <text v-else>
                    今日已用完
                  </text>
                </template>
                <text v-if="!item.free && !isMember">
                  会员每日免费3次
                </text>
              </view>
            </view>
          </view>
          <view v-if="showVip && config.parentPay === 2 && (!isMember || !item.free)" class="list-item__right" @click.stop="handleTicket(item)">
            {{ item.studyCoinCost }}学币购买
          </view>
        </view>
      </template>
    </view>
    <image v-if="showVip && config.parentPay === 2 && !isMember" class="member" :src="`${resourceUrl}arena_vip_bg_hfb.png`" mode="widthFix" @click="jumpPage('vip', { eventId: 'ks_ksjjc_ljkt_pay' })" />
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" bg-color="transparent">
      <view class="arena-popup">
        <view class="arena-popup__title">
          温馨提示
        </view>
        <view class="arena-popup__content">
          {{ popup.content }}
        </view>
        <view class="arena-popup__btn">
          <view class="btn close" @click="closePopup">
            取消
          </view>
          <view v-if="popup.confirmType === 'ticket'" class="btn confirm" @click="handleBuyTicket">
            去购买
          </view>
          <view v-if="popup.confirmType === 'coin'" class="btn confirm" @click="handleBuyCoin">
            去充值
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { isHFSApp, isHFSParent, isHFSStudent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/exam/images/academicReport/`,
      options: {},
      config: {},
      list: [],
      studyCoin: 0,
      userInfo: {},
      popup: {
        show: false,
        mode: 'center',
        overlay: true,
        confirmType: 'ticket',
        content: '',
      },
      currentTicket: {},
      typeList: [
        {
          icon: require('../static/academicReport/bagua.png'),
          bg: require('../static/academicReport/ticket_bagua.png'),
          text: '八卦报告',
          type: 'gossipReport',
          code: '2002',
          free: true, // 会员免费
          fn: 'checkGossipVisible',
        },
        {
          icon: require('../static/academicReport/chengji.png'),
          bg: require('../static/academicReport/ticket_chengji.png'),
          text: '成绩PK',
          type: 'examPk',
          code: '2003',
          fn: 'jumpPage',
        },
        {
          icon: require('../static/academicReport/banji.png'),
          bg: require('../static/academicReport/ticket_banji.png'),
          text: '班级穿越',
          type: 'cross',
          code: '2005',
          fn: 'jumpPage',
        },
        {
          icon: require('../static/academicReport/moni.png'),
          bg: require('../static/academicReport/ticket_moni.png'),
          text: '模拟成绩',
          type: 'simulation',
          code: '2006',
          fn: 'jumpPage',
        },
      ],
      defaultBg: require('../static/academicReport/ticket_moni.png'),
    }
  },
  computed: {
    isMember() {
      return this.userInfo.isMember || false
    },
    prefix() {
      let prefix = ''
      // #ifdef MP-WEIXIN
      prefix = '/v1/be-proxy'
      // #endif
      return prefix
    },
    examProxy() {
      let prefix = ''
      // #ifdef MP-WEIXIN
      prefix = '/v1/exam-proxy'
      // #endif
      return prefix
    },
    showVip() {
      // #ifdef H5
      if (isHFSStudent()) {
        return false
      }
      // #endif
      return true
    },
    isHFSAppStudent() {
      // #ifdef H5
      if (isHFSStudent()) {
        return true
      }
      // #endif
      return false
    },
    isHFSAppParent() {
      // #ifdef H5
      if (isHFSParent()) {
        return true
      }
      // #endif
      return false
    },
    configOptions() {
      const { scoreType, rankType, score, classRank, gradeRank } = this.config
      const params = { scoreType, rankType, score, classRank, gradeRank }
      return uni.$u.platform === 'mp' ? params : ''
    },
  },
  async onLoad(options) {
    this.options = options
    this.userInfo = uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    const shieldConfig = uni.getStorageSync('shieldConfig')
    const examConfigs = shieldConfig.examConfigs.find(v => +v.examId === +options.examId) || {}
    this.config = Object.assign({}, shieldConfig, examConfigs)
    this.reportEvent('ks_ksjjc_Pksjjc')
  },
  onShow() {
    this.getMyTickets()
  },
  methods: {
    async getMyTickets() {
      const res = await uni.$http.get(`${this.prefix}/v2/point-mall/sold-good/myTickets`)
      const { studyCoin = 0, tickets = [] } = res.data
      tickets.sort((a, b) => a.code - b.code)
      this.list = tickets.map((item) => {
        const { bg = '', type = '', free = false } = this.typeList.find(v => v.code === item.code) || {}
        return { ...item, type, bg: bg || this.defaultBg, free }
      })
      this.studyCoin = studyCoin
    },
    handleClick(item) {
      this[item.fn](item.type)
    },
    handleItem(item) {
      const row = this.typeList.find(v => +v.code === +item.code)
      this[row.fn](row.type)
    },
    // 八卦报告跳转前判断
    async checkGossipVisible(type) {
      const { gossipVisible, mode, examId } = this.options
      if (this.isMember || +gossipVisible === 1)
        return this.jumpPage(type)
      // 获取最新考试详情，兼容webview返回到当前页面重复扣券
      if (+gossipVisible !== 1) {
        const examDetail = await this.getExamDetail()
        if (+examDetail.gossipVisible === 1)
          return this.jumpPage(type)
      }
      const params = { examId, virtualGoodCode: '2002', mode, config: this.configOptions }
      let url = `/pages/growth/exchange${uni.$u.queryParams(params)}`
      // #ifdef MP-WEIXIN
      url = `/pages/browser/browser?url=${encodeURIComponent(`${feConfig.mobileUrl}${url}`)}`
      // #endif
      return uni.navigateTo({ url })
    },
    jumpPage(type, options = {}) {
      const { examId, mode, className, examName, scoreS, classRankS } = this.options
      const jumpMap = {
        gossipReport: { url: '/pages/examArena/gossipReport', params: { examId, mode, config: this.configOptions }, webview: uni.$u.platform === 'mp', event: 'ks_ksjjc_Bbgbg' },
        examPk: { url: '/pages/examArena/examPk', params: { examId, config: this.configOptions }, webview: uni.$u.platform === 'mp', event: 'ks_ksjjc_Bcjpk' },
        cross: { url: '/pages/examArena/cross', params: { examId, className, examName, scoreS, classRankS, config: this.configOptions }, webview: uni.$u.platform === 'mp', event: 'ks_ksjjc_Bbjcy' },
        simulation: { url: '/pages/examArena/simulation', params: { examId, examName, scoreS, classRankS, config: this.configOptions }, webview: uni.$u.platform === 'mp', event: 'ks_ksjjc_Bmncj' },
        vip: { url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member', target: 8, params: { ...options } },
        ticket: { url: '', target: 69, params: { virtualGoodCode: Number.parseFloat(options.code) } },
      }
      const { url = '', target, params, webview, event } = jumpMap[type] || {}
      // #ifdef MP-WEIXIN
      if (!url)
        return uni.showToast({ title: '请到APP端体验', icon: 'none' })
      if (webview)
        return uni.navigateTo({ url: `/pages/browser/browser?url=${encodeURIComponent(`${feConfig.mobileUrl}${url}?examDetail=${encodeURIComponent(JSON.stringify(params))}`)}` })
      uni.navigateTo({ url: `${url}${uni.$u.queryParams(params)}` })
      // #endif
      // #ifdef H5
      event && this.reportEventParams(event)
      if (isHFSApp() && target) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target, data: params }))
      }
      if (isMiniProgram() && target) {
        return jWeixin.miniProgram.navigateTo({ url: `${url}${uni.$u.queryParams(params)}` })
      }
      uni.navigateTo({ url: `${url}${uni.$u.queryParams(params)}` })
      // #endif
    },
    handleTicket(item) {
      if (this.studyCoin >= item.studyCoinCost) {
        this.popup.content = `当前学币剩余：${this.studyCoin}，是否花费${item.studyCoinCost}学币购买${item.name}？`
        this.popup.confirmType = 'ticket'
      }
      else {
        this.popup.content = '学币不足，是否前往充值？'
        this.popup.confirmType = 'coin'
      }
      this.currentTicket = item
      this.popup.show = true
    },
    async handleBuyTicket() {
      this.closePopup()
      const { soldGood = '', specificationKey: specification = '' } = this.currentTicket
      const params = { number: 1, payThrough: 2, soldGood, specification }
      await uni.$http.post(`${this.prefix}/v2/point-mall/exchange/sold-good`, params)
      await this.getMyTickets()
      uni.showToast({ title: '购买成功', icon: 'none' })
    },
    handleBuyCoin() {
      this.closePopup()
      this.jumpPage('vip', { type: 1, coin: 1 })
    },
    closePopup() {
      this.popup.show = false
    },
    reportEvent(event) {
      // #ifdef H5
      if (!event || typeof event !== 'string')
        return
      nativeBridge.callHandler('UMengEvent', event)
      // #endif
    },
    reportEventParams(event) {
      // #ifdef H5
      if (!event || typeof event !== 'string')
        return
      nativeBridge.callHandler('UmengEventParams', event)
      // #endif
    },
    async getExamDetail() {
      const res = await uni.$http.get(`${this.examProxy}/v4/exam/home-page`, { examId: this.options.examId })
      const { list = [] } = res.data || {}
      return list[0] || {}
    },
  },
}
</script>

<style lang="scss" scoped>
.arena {
  min-height: 100vh;
  background-color: #f6f6f6;
  padding: 20rpx 0;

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
}
.type {
  background: #ffffff;
  border-radius: 0 0 24px 24px;
  padding: 40rpx 30rpx;
  margin-bottom: 20rpx;
  &-list {
    display: flex;
    margin-bottom: 20rpx;
    &__item {
      width: calc(100% / 4);
      display: flex;
      flex-direction: column;
      align-items: center;
      .icon {
        width: 104rpx;
        height: 104rpx;
        margin-bottom: 10rpx;
      }
      .text {
        font-size: 26rpx;
        color: #333333;
      }
    }
  }
  &-tips {
    position: relative;
    padding: 22rpx 30rpx;
    background: #f8f8f8;
    border-radius: 24rpx;
    &__title {
      width: 68rpx;
      height: 28rpx;
      margin-bottom: 6rpx;
    }
    &__icon {
      width: 84rpx;
      height: 66rpx;
      position: absolute;
      top: 22rpx;
      right: 24rpx;
    }
    &__text {
      position: relative;
      font-size: 24rpx;
      color: #333333;
    }
  }
}
.study {
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  &-title {
    font-size: 32rpx;
    font-weight: 500;
    color: #333333;
  }
  &-coin {
    display: flex;
    align-items: center;
    &__num {
      font-size: 26rpx;
      color: #333333;
    }
    &__buy {
      display: flex;
      align-items: center;
      margin-left: 30rpx;
      font-size: 26rpx;
      color: #00C196;
      .icon {
        width: 12rpx;
        height: 16rpx;
        margin-left: 6rpx;
      }
    }
  }
}
.list {
  padding: 20rpx 30rpx;
  &-item {
    position: relative;
    padding: 18rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    &:last-child {
      margin-bottom: 0;
    }
    &__bg {
      width: 100%;
      position: absolute;
      top: 0;
      left: 0;
    }
    &__left {
      position: relative;
      display: flex;
      align-items: center;
      .ticket {
        position: relative;
        margin-right: 18rpx;
        .bg {
          width: 110rpx;
          height: 118rpx;
        }
        .content {
          width: 100%;
          position: absolute;
          bottom: 10rpx;
          left: 0;
          color: #00C196;
          text-align: center;
          z-index: 1;
          .remain {
            font-size: 40rpx;
            font-weight: 500;
            .unit {
              font-size: 18rpx;
              margin-left: 4rpx;
            }
          }
          .name {
            font-size: 22rpx;
          }
        }
        .free {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 30rpx;
          color: #00C196;
          white-space: nowrap;
          z-index: 1;
        }
      }
      .message {
        .title {
          font-size: 30rpx;
          font-weight: 500;
          color: #333333;
          margin-bottom: 4rpx;
        }
        .count {
          font-size: 26rpx;
          color: #939393;
        }
      }
    }
    &__right {
      width: 168rpx;
      height: 58rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      background: #F0FFFC;
      border-radius: 30rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: #00C196;
    }
  }
}
.invite {
  padding: 0 30rpx;
  &-img {
    width: 100%;
  }
}
.member {
  width: 100%;
  position: fixed;
  left: 0;
  bottom: 0;
  box-shadow: 0 -4rpx 16rpx 0 rgba(0,0,0,0.06);
  z-index: 9999;
}
</style>
