<template>
  <view class="detail">
    <view class="detail-header" @click="jumpPointAnalysis">
      <view class="detail-header__content">
        <image class="detail-header__icon" src="../static/paper/icon_kb_analysis.png" />
        <view class="detail-header__text">
          试卷知识点精准分析
        </view>
      </view>
      <u-icon name="arrow-right" size="30rpx" color="#999" />
    </view>
    <view class="detail-list">
      <view v-for="(item, index) in paperDetail.blocks || []" :key="index" class="detail-list__item">
        <view class="title one-txt-cut">
          {{ item.title }}
        </view>
        <view v-for="(question, ix) in item.questions" :key="ix" class="content" @click="jumpQuestionDetail(questionIndex(index, ix))">
          <view class="content-title">
            <view class="content-title__type">
              第{{ questionIndex(index, ix) + 1 }}题
            </view>
            <view class="content-title__star">
              <text class="text">
                难度
              </text>
              <image v-for="ix in question.difficulty" :key="`yellow${ix}`" class="icon" src="../static/paper/exam_score_star_yellow.png" />
              <image v-for="ix in 5 - question.difficulty" :key="`gray${ix}`" class="icon" src="../static/paper/exam_score_star_gray.png" />
            </view>
          </view>
          <view class="content-kbQuestionCore">
            <KbQuestionCore :question="question" />
          </view>
        </view>
      </view>
    </view>
    <view class="detail-footer">
      <view v-if="isMember" class="vip" @click="downloadPaper">
        <image class="vip-icon" src="../static/paper/repository_icon_vip.png" />
        <view>下载试卷</view>
      </view>
      <view v-else>
        <view v-if="+options.buyed">
          <view v-if="!specialGood.cost" class="vip" @click="downloadPaper">
            <image class="vip-icon" src="../static/paper/repository_icon_vip.png" />
            <view>下载试卷</view>
          </view>
          <view v-else class="normal">
            <view class="normal-coin" @click="downloadPaper">
              下载试卷
            </view>
            <view class="normal-vip" @click="clickVip">
              <image class="vip-icon" src="../static/paper/repository_icon_vip.png" />开通会员
            </view>
          </view>
        </view>
        <view v-else>
          <view v-if="!specialGood.cost">
            <view v-if="showCoupon && !isMiniProgram" class="coupon" @click="downloadCoupon">
              当前有{{ ticketInfo.count }}张试卷下载兑换券——<text class="active">
                使用兑换券下载
              </text>
            </view>
          </view>
          <view v-else>
            <view class="normal">
              <view class="normal-coin" @click="downloadCoin">
                {{ specialGood.cost }}学币{{ isMiniProgram ? '' : '/兑换券' }}下载
              </view>
              <view class="normal-vip" @click="clickVip">
                <image class="vip-icon" src="../static/paper/repository_icon_vip.png" />开通会员
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view v-if="!isMember && showTicketPopTag && !isMiniProgram" class="detail-ticket">
      <TicketPop name="试卷下载券" :count="ticketInfo.count" @go-to-growth="goToGrowth" />
    </view>
    <Popup :popup="popup" @close="closeTicketPopup" @submit="downloadCoupon" @exchange="goToGrowth" />
  </view>
</template>

<script>
import kbQuestionCore from '../../components/kbQuestionCore.vue'
import ticketPop from '../../components/ticketPop.vue'
import Popup from '../components/ticketPopup.vue'
import { isHFSApp, isHFSParent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { KbQuestionCore: kbQuestionCore, TicketPop: ticketPop, Popup },
  data() {
    return {
      ticketData: {
        code: 2020,
        name: '试卷下载券',
      },
      options: {},
      paperDetail: {},
      specialGood: {},
      ticketInfo: {},
      popup: {
        show: false,
        mode: 'center',
        overlay: true,
        style: 'mall',
        name: '',
        content: '',
        singleBtn: false,
        count: 0,
      },
      showTicketPopTag: false,
    }
  },
  computed: {
    isHFSParent() {
      return isHFSParent()
    },
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    isMember() {
      return !this.userInfo.isMember
    },
    isMiniProgram() {
      return isMiniProgram()
    },
    questionIndex() {
      return (index, ix) => {
        return this.paperDetail.blocks.slice(0, index).reduce((total, item) => {
          return total + item.questions.length
        }, 0) + ix
      }
    },
    showCoupon() {
      const { id, buyed } = this.options
      const { count = 0, exchanged = [] } = this.ticketInfo
      return +buyed === 0 && exchanged.findIndex(v => +v.targetId === +id) === -1 && count > 0
    },
  },
  async onLoad(options) {
    this.options = options
    uni.setNavigationBarTitle({ title: uni.$u.os() === 'android' ? this.truncateString(options.name) : options.name })
    await this.getPaperDetail(options.id)
    if (!this.isMember && (this.isHFSParent || this.isMiniProgram)) {
      await this.getGoodsList()
    }
  },
  onShow() {
    // this.getTicketRight()
  },
  methods: {
    // 获取试卷详情
    async getPaperDetail(id) {
      const params = {
        fields_type: 'full',
        ques_type: 'stem',
      }
      const res = await uni.$http.get(`/kb_api/v2/exampapers/${id}`, params)
      this.paperDetail = res.data
    },
    // 获取商品列表
    async getGoodsList() {
      const res = await uni.$http.get('/v2/payments/goods-list-hfb', {}, { custom: { error: false } })
      const { specialGoods = [] } = res.data || {}
      this.specialGood = specialGoods[0] || {}
    },
    // 获取指定功能券权益
    async getTicketRight() {
      const res = await uni.$http.get(`/v3/grow/ticket/right?code=${this.ticketData.code}`)
      this.ticketInfo = res.data || {}
      this.showTicketPopTag = true
    },
    // 券兑换服务
    async downloadCoupon() {
      this.closeTicketPopup()
      const { id } = this.options
      await uni.$http.post('/v3/grow/ticket-service', { code: this.ticketData.code, targetId: id })
      uni.$u.toast('兑换成功')
      this.options.buyed = 1
      uni.$emit('buyed', { id })
      this.downloadPaper()
      // this.getTicketRight()
    },
    jumpPointAnalysis() {
      return uni.navigateTo({
        url: '/knowledgePages/paperDetail/pointAnalysis',
        success: (res) => {
          const { name, score, type_score, statistics } = this.paperDetail
          res.eventChannel.emit('pointAnalysis', { name, score, type_score, statistics })
        },
      })
    },
    jumpQuestionDetail(index) {
      return uni.navigateTo({
        url: '/knowledgePages/paperDetail/questionDetail',
        success: (res) => {
          res.eventChannel.emit('questionList', { index, questionList: this.paperDetail.blocks.reduce((total, item) => total.concat(item.questions.map(v => v.id)), []) })
        },
      })
    },
    showTicketPopup() {
      this.popup.name = this.ticketData.name
      this.popup.count = this.ticketInfo.count
      this.popup.singleBtn = this.ticketInfo.count <= 0
      this.popup.content = `确认使用${this.ticketData.name}?`
      this.popup.show = true
    },
    closeTicketPopup() {
      this.popup.show = false
    },
    downloadPaper() {
      if (this.isMiniProgram) {
        return this.miniDownload()
      }
      nativeBridge.callHandler('commitPointsTask', JSON.stringify({ taskId: 15 }))
      nativeBridge.callHandler('downloadTiKuPaper', this.options.id)
    },
    downloadCoin() {
      if (this.isMiniProgram) {
        return this.miniDownload()
      }
      if (this.ticketInfo.count > 0) {
        return this.showTicketPopup()
      }
      nativeBridge.registerHandler('enableDownloadPaper', (id) => {
        if (id !== this.options.id)
          return
        this.options.buyed = 1
        uni.$emit('buyed', { id })
      })
      nativeBridge.callHandler('payTiKuPaper', JSON.stringify({ paper_id: this.options.id, ...this.specialGood }))
    },
    miniDownload() {
      const params = { ...this.specialGood, ...this.options }
      params.name = decodeURIComponent(params.name || '')
      !+params.buyed && this.isMember && (params.buyed = 1)
      return jWeixin.miniProgram.navigateTo({ url: `/tabPages/paperDownload/index${uni.$u.queryParams(params)}` })
    },
    clickVip() {
      if (isHFSApp()) {
        const eventId = 'sjxz_sjxq_kthy_pay'
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 8, eventId, data: { eventId } }))
      }
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
    goToGrowth() {
      const targetUrl = '/pages/growth/index'
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: targetUrl })
      }
      return uni.navigateTo({ url: targetUrl })
    },
    truncateString(str) {
      const num = 16
      if (str.length > num) {
        return `${str.slice(0, num)}...`
      }
      return str
    },
  },
}
</script>

<style lang="scss" scoped>
.detail {
  min-height: 100vh;
  &-header {
    height: 120rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 1rpx solid #e5e5e5;
    border-left: none;
    border-right: none;
    padding: 0 30rpx;
    position: sticky;
    top: 0;
    left: 0;
    background: #fff;
    z-index: 10;
    &__content {
      display: flex;
      align-items: center;
    }
    &__icon {
      width: 46rpx;
      height: 46rpx;
    }
    &__text {
      font-size: 30rpx;
      color: #333;
      margin-left: 20rpx;
    }
  }
  &-list {
    padding-bottom: 180rpx;
    &__item {
      padding: 0 30rpx;
      .title {
        font-size: 26rpx;
        color: #333;
        padding: 20rpx 30rpx;
        border: 1rpx solid #e5e5e5;
        border-left: none;
        border-right: none;
        background: #f2f2f2;
        position: sticky;
        top: 120rpx;
        left: 0;
        margin: 0 -30rpx;
        z-index: 1;
      }
      .content {
        padding: 20rpx 0;
        border-bottom: 1rpx solid #e5e5e5;
        &:last-child {
          border-bottom: none;
        }
        &-title {
          display: flex;
          align-items: center;
          margin-bottom: 10rpx;
          &__type {
            font-size: 30rpx;
            color: #333333;
            margin-right: 20rpx;
          }
          &__star {
            display: flex;
            align-items: center;
            .text {
              font-size: 24rpx;
              color: #333333;
              margin-right: 10rpx;
            }
            .icon {
              width: 18rpx;
              height: 18rpx;
              margin-right: 5rpx;
            }
          }
        }
        &-kbQuestionCore {
          max-height: 320rpx;
          overflow: hidden;
          position: relative;
        }
      }
    }
  }
  &-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    z-index: 10;
    .coupon {
      width: 100%;
      height: 98rpx;
      color: #333333;
      font-size: 26rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f6f6f6;
      border-radius: 16rpx 16rpx 0 0;
      padding-bottom: 26rpx;
      margin-bottom: -26rpx;
      .active {
        color: #00C196;
        font-weight: 500;
      }
    }
    .vip, .normal {
      width: 100%;
      height: 88rpx;
      color: #fff;
      font-size: 30rpx;
      display: flex;
      align-items: center;
      border-radius: 16rpx 16rpx 0 0;
      box-shadow: 0rpx -4rpx 4rpx 0rpx rgba(0,0,0,0.04);
      overflow: hidden;
    }
    .vip {
      justify-content: center;
      font-weight: 500;
      background: #00C196;
      &-icon {
        width: 34rpx;
        height: 30rpx;
        margin-right: 10rpx;
      }
    }
    .normal {
      &-coin, &-vip {
        width: 50%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      &-coin {
        font-size: 26rpx;
        color: #333333;
        background: #f6f6f6;
      }
      &-vip {
        font-weight: 500;
        background: #00C196;
      }
    }
  }
}
</style>
