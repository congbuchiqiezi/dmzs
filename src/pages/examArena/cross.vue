<template>
  <view />
  <view class="cross">
    <view class="cross-head">
      <view class="nameInfo">
        {{ options.examName }}
      </view>
      <view class="scoreInfo">
        <view class="item">
          <view class="text">
            我的分数
          </view>
          <view class="count">
            {{ options.scoreS }}
          </view>
        </view>
        <view class="item">
          <view class="text">
            {{ rankText }}
          </view>
          <view class="count">
            {{ options.classRankS }}
          </view>
        </view>
      </view>
      <view class="chuanyue" @click="openPopup">
        <image src="../../static/examArena/cross/chuanyue_main_btn.png" class="picture" />
      </view>
    </view>
    <view class="cross-main">
      <view class="title">
        穿越记录
      </view>
      <view v-if="!crossInfo.records.length" class="empty-text">
        你还没玩班级穿越哦
      </view>
      <view v-else class="records">
        <view class="thead">
          <view class="tr">
            <view>穿越后的班级</view>
            <view>穿越后的{{ rankText }}</view>
          </view>
        </view>
        <view class="tbody">
          <view v-for="(item, index) in crossInfo.records" :key="index" class="tr">
            <view>{{ classFormat(item.class_name) }}</view>
            <view>{{ item.rankString }}</view>
          </view>
        </view>
      </view>
    </view>
    <view class="cross-footer">
      <view class="title">
        用法提示
      </view>
      <view class="tips">
        <view>· 穿越后的班级再次穿越免费。</view>
        <view>· 建议等所有学科成绩发布后再使用班级穿越。否则会仅以已发布的成绩作为所处置依据，导致结果不准确。</view>
      </view>
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" bg-color="transparent">
      <view v-if="popup.type === 1" class="prompt-popup">
        <view class="prompt-popup__content">
          <view class="title">
            温馨提示
          </view>
          <view class="text">
            {{ promptMap[warningType] }}
          </view>
          <view v-if=" warningType >= 3" class="btns">
            <view class="btn btnCancel" @click="closePopup">
              取消
            </view>
            <view class="btn" @click="start">
              确认
            </view>
          </view>
          <view v-else class="btns">
            <view class="btn" @click="closePopup">
              我知道了
            </view>
          </view>
        </view>
      </view>
      <view v-else-if="popup.type === 2" class="cross-popup">
        <view class="cross-popup__title">
          选择我要穿越的班级
        </view>
        <u-radio-group v-model="currentClassName" class="cross-popup__list" @change="groupChange">
          <scroll-view scroll-y="true" style="height: 550rpx">
            <view v-for="(item, index) in crossInfo.classNames" :key="index" class="list-cell" @click="groupChange(item)">
              <span>{{ classFormat(item) }}</span>
              <u-radio :key="index" :name="item" active-color="#ffbe00" />
            </view>
          </scroll-view>
        </u-radio-group>
        <view class="cross-popup__fixed">
          <view class="btn default" @click="closePopup">
            取消
          </view>
          <view class="btn orange" @click="submit">
            我要穿越
          </view>
        </view>
      </view>
      <view v-else-if="popup.type === 3" class="result-popup">
        <view class="result-popup__content">
          <view class="c_bg">
            <view class="text">
              穿越成功
            </view>
            <view v-if="[2, 5].includes(config.rankType)" class="text">
              您穿越到 {{ resultData.class_name }} 班，能排第 <span style="color: red;"> {{ resultData.rank }}</span>名
            </view>
            <view v-else-if="[3, 6].includes(config.rankType)" class="text">
              您穿越到 {{ resultData.class_name }} 班，能击败 <span style="color: red;"> {{ resultData.defeatRatio }}%</span>的学生
            </view>
            <view v-else-if="[4].includes(config.rankType)" class="text">
              您穿越到 {{ resultData.class_name }} 班，所处的班级等第为 <span style="color: red;"> {{ resultData.rankPart }}</span>
            </view>
            <view v-else class="text">
              请关闭窗口在穿越记录中查看结果
            </view>
          </view>
          <view class="btns">
            <view class="btn" @click="closePopup">
              我知道了
            </view>
          </view>
        </view>
      </view>
      <view v-else-if="popup.type === 4" class="prompt-popup">
        <view class="prompt-popup__content">
          <view class="title">
            温馨提示
          </view>
          <view class="text">
            <view>今日免费使用次数剩余{{ ticketsInfo.leftFreeChance }}次，明天自动恢复为3次。</view>
          </view>
          <view class="btns">
            <view class="btn" @click="handleCross">
              我知道了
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
      virtualGoodCode: '2005',
      popup: {
        show: false,
        mode: 'center',
        overlay: true,
        style: '',
        type: null,
      },
      crossInfo: {
        classNames: [],
        records: [],
      },
      resultData: {},
      currentClassName: '',
      warningType: null,
      promptMap: {
        1: '只有一个班, 没有能穿越的班级哦!',
        2: '应政策要求，分数和排名均不公开展示，不支持班级穿越。',
        3: '应政策要求，分数不公开展示，是否继续进行排名穿越。',
        4: '应政策要求，排名不公开展示，是否继续进行分数穿越。',
      },
    }
  },
  computed: {
    rankText() {
      const rankTextMap = {
        2: '班级排名',
        3: '班级击败率',
        4: '班级等第',
        5: '班级排名',
        6: '班级击败率',
      }
      return rankTextMap[this.config.rankType] || '班级排名'
    },
  },
  async onLoad() {
    this.getCross()
    this.getMyTickets()
  },
  methods: {
    start() {
      this.showPopup(2, { mode: 'bottom' })
    },
    showPopup(type, params = {}) {
      this.popup = { ...this.popup, show: true, type, ...params }
    },
    submit() {
      if (!this.currentClassName)
        return uni.showToast({ title: '请先选择你要穿越的班级', icon: 'none' })
      this.closePopup()
      if (this.crossInfo.records.some(item => item.class_name === this.currentClassName))
        return this.handleCross()// 已经穿越过的班级
      if (this.ticketsInfo.leftFreeChance > 0)
        return this.showPopup(4, { mode: 'center' })
      return uni.navigateTo({
        url: `/pages/growth/exchange${uni.$u.queryParams({ examId: this.options.examId, virtualGoodCode: this.virtualGoodCode })}`,
        events: {
          exchangeTicketCallBack: () => {
            this.handleCross()
          },
        },
      })
    },
    groupChange(item) {
      this.currentClassName = item
    },
    openPopup() {
      /* 分数配置 */
      const scoreConfig = this.config.score !== 1
      /* 班级配置 */
      const classRankConfig = this.config.classRank !== 1
      /* 默认为第一个类型的弹层 */
      let type = 1
      let mode = 'center'
      const conditions = [
        [() => this.crossInfo.classNames.length === 0, 1], /* 没有能穿越的班级 */
        [() => !scoreConfig && !classRankConfig, 2], /* 分数和排名均不公开展示 */
        [() => !scoreConfig && classRankConfig, 3], /* 分数不公开展示 */
        [() => scoreConfig && !classRankConfig, 4], /* 排名不公开展示 */
        [() => scoreConfig && classRankConfig, null], /* 正常展示 */
      ]

      for (const [condition, warningType] of conditions) {
        if (condition()) {
          if (!warningType) {
            mode = 'bottom'
            type = 2
          }
          else {
            mode = 'center'
            type = 1
          }
          this.warningType = warningType
          this.showPopup(type, { mode })
          return
        }
      }
    },
    closePopup() {
      Object.assign(this.popup, { mode: 'center', type: null, show: false })
    },
    /* 调用穿越的api */
    async handleCross() {
      const res = await uni.$http.post(`/v2/exam/${this.options.examId}/cross`, {
        examId: this.options.examId,
        className: this.currentClassName,
        payerType: 5,
        curClassName: this.options.className,
      })
      this.resultData = res.data
      this.showPopup(3, { mode: 'center' })
      this.currentClassName = ''
      this.getCross()
      this.getMyTickets()
    },
    /* 获取穿越记录 */
    async getCross() {
      const res = await uni.$http.get(`/v2/exam/${this.options.examId}/cross${uni.$u.queryParams({ curClassName: this.options.className, examId: this.options.examId })}`)
      /* 班级配置 */
      const classRankConfig = this.config.classRank !== 1
      /* rankType配置 */
      const rankConfig = this.config.rankType
      this.crossInfo = res.data
      const rankTextMap = {
        2: item => `第${item.rank}名`,
        3: item => `${item.defeatRatio}%`,
        4: item => `${item.rankPart}`,
      };
      (this.crossInfo.records || []).forEach((item) => {
        if (classRankConfig) {
          item.rankString = rankTextMap[rankConfig] ? rankTextMap[rankConfig](item) : ''
        }
        else {
          item.rankString = '--'
        }
      })
    },
    classFormat(item) {
      if (!item)
        return ''
      if (item.slice(-1) === '班')
        return item
      return `${item}班`
    },
  },
}
</script>

<style lang="scss" scoped>
.cross {
  min-height: 100vh;
  background: url('../../static/examArena/cross/chuanyue_bg.png') no-repeat;
  background-size: 100% 100%;
  padding: 20rpx 0;
  &-head {
    margin: 0rpx 30rpx;
    height: 480rpx;
    background-color: #ffffff;
    border-radius: 20rpx;
    padding-top: 60rpx;
    .nameInfo {
      width: 100%;
      text-align: center;
      font-size: 32rpx;
      color: #939393;
    }
    .scoreInfo {
      width: 100%;
      display: flex;
      justify-content: space-evenly;
      margin-top: 60rpx;
      .item {
        flex: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        .text {
          color: #333;
          font-size: 32rpx;
        }
        .count {
          color: #f3552f;
          font-size: 32rpx;
          font-weight: bold;
          margin: 20rpx 0;
        }
      }
    }
    .chuanyue {
      width: 100%;
      display: flex;
      justify-content: center;
      margin-top: 40rpx;
      .picture {
        width: 330rpx;
        height: 96rpx;
        border-radius: 96rpx;
      }
    }
  }
  &-main,&-footer {
    margin: 20rpx 30rpx 0 30rpx;
    min-height: 300rpx;
    border-radius: 20rpx;
    background-color: #ffffff;
    padding: 10rpx 20rpx 20rpx 20rpx;
    .title {
      position: relative;
      color: #444;
      font-size: 32rpx;
      border-bottom: 1rpx solid #e6e6e6;
      height: 100rpx;
      display: flex;
      align-items: center;
      padding-left: 40rpx;
      &::after {
        content: '';
        position: absolute;
        width: 4rpx;
        height: 34rpx;
        left: 16rpx;
        top: 50%;
        transform: translateY(-50%);
        background-color: #ffba1d;
      }
    }
    .empty-text {
      color: #939393;
      font-size: 28rpx;
      width: 100%;
      height: 160rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .records {
      width: 100%;
      min-height: 160rpx;
      .thead {
          width: 100%;
          padding: 0 20rpx;
          .tr {
            width: 100%;
            height: 100rpx;
            border-bottom: 1rpx solid #e6e6e6;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: #939393;
            font-size: 28rpx;
          }
      }
      .tbody {
        width: 100%;
        padding: 0 20rpx;
        .tr {
          width: 100%;
          height: 100rpx;
          border-bottom: 1rpx solid #e6e6e6;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #939393;
          font-size: 28rpx;
        }
        .tr:last-child {
          border-bottom: none;
        }
      }
    }
    .tips {
      width: 100%;
      color: #939393;
      height: 170rpx;
      font-size: 28rpx;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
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
      .btnCancel{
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

.cross-popup {
  position: relative;
  width: 100%;
  background: #f6f6f6;
  max-height: 800rpx;
  &__title{
    width: 100%;
    height: 100rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #e6e6e6;
    color: #333;
    font-size: 36rpx;
  }
  &__list{
    width: 100%;
    max-height: 700rpx;
    padding-bottom: 140rpx;
    display: flex;
    flex-direction: column;
    padding: 20rpx;
    padding-bottom: 180rpx;
    .list-cell{
      width: 100%;
      height: 80rpx;
      color: #333;
      font-size: 32rpx;
      border-bottom: 1rpx solid #E6E6E6;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx;
    }
  }
  &__fixed{
    width: 100%;
    position: absolute;
    bottom: 0;
    height: 140rpx;
    background-color: #fff;
    display: flex;
    justify-content: space-evenly;
    align-items: center;
    padding: 0 20rpx;
    .btn{
      width: 45%;
      height: 84rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      font-weight: 500;
      margin: 0 auto 12rpx;
    }
    .default{
      background-color: transparent;
      border: 2rpx solid #afacab;
      color: #afacab;
    }
    .orange{
      background: linear-gradient(225deg,#ffc749, #ffba1d);
      color: #ffffff;
    }
  }
}
.result-popup {
  position: relative;
  width: 600rpx;
  background: #ffffff;
  border-radius: 10rpx;
  background: url('../../static/examArena/cross/chuanyue_succeed.png') no-repeat;
  background-size: 100% 100%;
  &__content {
    position: relative;
    width: 100%;
    z-index: 1;
    .title {
      font-size: 40rpx;
      font-weight: bold;
      color: #333333;
      text-align: center;
      margin-bottom: 28rpx;
    }
    .c_bg{
      width: 100%;
      height: 340rpx;
      display: flex;
      flex-direction: column;
      justify-content: center;
      view{
        width: 100%;
        text-align: center;
        color: #E6E6E6;
        font-size: 32rpx;
      }
    }
    .text{
      font-size: 32rpx;
      line-height: 40rpx;
      padding: 10rpx 10rpx 40rpx 10rpx;
    }
    .btns{
      width: 100%;
      display: flex;
      padding: 20rpx;
      .btn {
        flex: 1;
        height: 84rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
        font-weight: 500;
        color: #ffffff;
        background: linear-gradient(225deg,#f46338, #f46338);
        border-radius: 106rpx;
        margin: 0 20rpx 12rpx;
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
