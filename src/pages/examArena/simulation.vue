<template>
  <view class="simulation">
    <image src="../../static/examArena/simulation/simu_img_toutu.png" class="toutu" />
    <view class="simulation-main">
      <view class="nameInfo">
        {{ options.examName }}
      </view>
      <view class="scoreInfo">
        <view class="item">
          <view class="count">
            {{ resultData.scoreS }}
          </view>
          <view class="text">
            我的分数
          </view>
        </view>
        <view class="item">
          <view class="count">
            {{ resultData.classRankS }}
          </view>
          <view class="text">
            {{ `班级${rankText}` }}
          </view>
        </view>
        <view class="item">
          <view class="count">
            {{ resultData.gradeRankS }}
          </view>
          <view class="text">
            {{ `年级${rankText}` }}
          </view>
        </view>
      </view>
      <view class="tab-section">
        <view class="title">
          选择任意一项进入模拟
        </view>
        <div class="main">
          <view class="tab-item" @click="openPopup(1)">
            <image src="../../static/examArena/simulation/simu_icon_fenshu.png" class="picture" />
            <view>分数模拟</view>
          </view>
          <view class="tab-item" @click="openPopup(2)">
            <image src="../../static/examArena/simulation/simu_icon_banji.png" class="picture" />
            <view>班级排名</view>
          </view>
          <view class="tab-item" @click="openPopup(3)">
            <image src="../../static/examArena/simulation/simu_icon_nianji.png" class="picture" />
            <view>年级排名</view>
          </view>
        </div>
      </view>
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" bg-color="transparent">
      <view v-if="popup.type === 1" class="prompt-popup">
        <view class="prompt-popup__content">
          <view class="text">
            <u--input v-if="itemType === 1" v-model="scoreValue" type="number" placeholder="请输入想要考到的分数" border="bottom" clearable />
            <u--input v-else-if="itemType === 2" v-model="classValue" type="number" placeholder="请输入想要考到的班级排名" border="bottom" clearable />
            <u--input v-else-if="itemType === 3" v-model="gradeValue" type="number" placeholder="请输入想要考到的年级排名" border="bottom" clearable />
          </view>
          <view class="btns">
            <view class="btn gray" @click="initPage">
              取消
            </view>
            <view class="btn" @click="submit">
              确认
            </view>
          </view>
        </view>
      </view>
      <view v-else-if="popup.type === 2" class="prompt-popup">
        <view class="prompt-popup__content">
          <view class="title">
            温馨提示
          </view>
          <view class="text">
            {{ promptMap[itemType] }}
          </view>
          <view class="btns">
            <view class="btn" @click="initPage">
              我知道了
            </view>
          </view>
        </view>
      </view>
      <view v-else-if="popup.type === 3" class="prompt-popup">
        <view class="prompt-popup__content">
          <view class="title">
            温馨提示
          </view>
          <view class="text">
            <view>今日免费使用次数剩余{{ ticketsInfo.leftFreeChance }}次，明天自动恢复为3次。</view>
          </view>
          <view class="btns">
            <view class="btn" @click="immediateUse">
              立即使用
            </view>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import ticket from './ticket.js'

export default {
  mixins: [ticket],
  data() {
    return {
      virtualGoodCode: '2006',
      resultData: {},
      popup: {
        show: false,
        mode: 'center',
        overlay: true,
        style: '',
        type: null,
      },
      itemType: null,
      scoreValue: undefined,
      gradeValue: undefined,
      classValue: undefined,
      commonValue: undefined,
      promptMap: {
        1: '应政策要求，分数不公开展示，无法进行模拟。',
        2: '应政策要求，班级排名不公开展示，无法进行模拟。',
        3: '应政策要求，年级排名不公开展示，无法进行模拟。',
      },
    }
  },
  computed: {
    rankText() {
      const rankType = this.config.rankType
      const textMap = { 3: '击败率', 4: '等第', 6: '击败率' }
      return textMap[rankType] || '排名'
    },
  },
  onShow() {
    this.initPage()
    this.getSimulation()
    this.getMyTickets()
  },
  methods: {
    initPage() {
      const resetValues = {
        itemType: null,
        classValue: undefined,
        scoreValue: undefined,
        gradeValue: undefined,
        commonValue: undefined,
      }
      Object.assign(this, resetValues)
      this.closePopup()
    },
    showPopup(type, params = {}) {
      this.popup = { ...this.popup, show: true, type, ...params }
    },
    closePopup() {
      Object.assign(this.popup, { type: null, show: false })
    },
    openPopup(type) {
      this.itemType = type
      if (type === 1)
        return this.showPopup(this.config.score === 1 ? 2 : 1)
      if (type === 2)
        return this.showPopup(this.config.classRank === 1 ? 2 : 1)
      if (type === 3) {
        if (!this.userInfo.isMember)
          return uni.showToast({ title: '年级排名仅限会员模拟', icon: 'none' })
        return this.showPopup(this.config.gradeRank === 1 ? 2 : 1)
      }
    },
    submit() {
      const valueMap = { 1: this.scoreValue, 2: this.classValue, 3: this.gradeValue }
      this.commonValue = valueMap[this.itemType]
      if (!this.commonValue)
        return uni.showToast({ title: '请先填写模拟数据！', icon: 'none' })
      if (this.ticketsInfo.leftFreeChance > 0)
        return this.showPopup(3)
      this.closePopup()
      return uni.navigateTo({
        url: `/pages/growth/exchange${uni.$u.queryParams({ examId: this.options.examId, virtualGoodCode: this.virtualGoodCode, ...this.options, itemType: this.itemType, value: this.commonValue })}`,
      })
    },
    immediateUse() {
      this.closePopup()
      uni.navigateTo({ url: `/pages/examArena/simulationResult${uni.$u.queryParams({ ...this.options, itemType: this.itemType, value: this.commonValue })}` })
    },
    /* 获取模拟成绩 */
    async getSimulation() {
      const res = await uni.$http.get(`/v2/exam/${this.options.examId}/simulation`)
      this.resultData = res.data
    },
  },
}
</script>

<style lang="scss" scoped>
.simulation {
  min-height: 100vh;
  background: url('../../static/examArena/simulation/simu_bg_home.png') no-repeat;
  background-size: 100% 100%;
  padding: 20rpx 0;
  .toutu {
    width: 100%;
    height: 240rpx;
  }
  &-main {
    background-color: #ffffff;
    border-radius: 20rpx;
    padding-top: 60rpx;
    margin: 0rpx 30rpx;
    .nameInfo {
      width: 100%;
      text-align: center;
      font-size: 36rpx;
      color: #333;
    }
    .scoreInfo {
      width: 100%;
      margin-top: 60rpx;
      padding-bottom: 20rpx;
      display: flex;
      justify-content: space-evenly;
      border-bottom: 1rpx solid #e6e6e6;
      .item {
        flex: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        .count {
          color: #f3552f;
          font-size: 32rpx;
          font-weight: bold;
        }
        .text {
          color: #939393;
          font-size: 32rpx;
          margin: 20rpx 0;
        }
      }
    }
    .tab-section{
      width: 100%;
      height: 400rpx;
      margin-top: 40rpx;
      .title {
        width: 100%;
        height: 60rpx;
        text-align: center;
        line-height: 60rpx;
        color: #000;
        font-weight: bold;
        font-size: 40rpx;
      }
      .main {
          width: 100%;
          display: flex;
          margin-top: 40rpx;
          .tab-item {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            .picture {
              width: 160rpx;
              height: 140rpx;
              margin: 30rpx;
            }
            view {
              font-size: 32rpx;
              color: #333;
              font-weight: bold;
            }
          }
      }
    }
  }
}

.prompt-popup {
  position: relative;
  width: 600rpx;
  background: #ffffff;
  border-radius: 10rpx;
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
    .text{
      font-size: 32rpx;
      line-height: 40rpx;
      padding: 10rpx 10rpx 40rpx 10rpx;
    }
    .btns{
      width: 100%;
      display: flex;
      .btn {
        flex: 1;
        height: 84rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
        font-weight: 500;
        color: #ffffff;
        background: linear-gradient(225deg,#ffc749, #ffba1d);
        border-radius: 106rpx;
        margin: 0 20rpx 12rpx;
      }
      .gray{
        background: #e6e6e6;
        color: #333;
      }
    }
    .tips {
      font-size: 24rpx;
      color: #939393;
      text-align: center;
    }
    .close {
      position: absolute;
      right: 20rpx;
      top: 12rpx;
      padding: 20rpx;
    }
  }
}
</style>
