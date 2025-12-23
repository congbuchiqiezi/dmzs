<template>
  <view class="examPk">
    <u-sticky class="examPk-sticky" :custom-nav-height="0">
      <Tabs :list="bar" :current="currentIdx" key-name="name" :custom-inactive-style="inactiveStyle" @change="subjectClick" />
    </u-sticky>
    <!-- pk我的 -->
    <view v-if="currentIdx === 1 && isMember" class="examPk-firstTab">
      <view v-if="comparedRecord.length" class="list-content">
        <view v-for="(item, index) in comparedRecord" :key="index" class="item">
          <view class="item-left">
            <view class="name">
              {{ item.name }}
            </view>
            <view class="time">
              {{ $u.timeFormat(item.time, 'yyyy-mm-dd') }}
            </view>
          </view>
          <view class="item-right" @click="handlePK(item)">
            PK他
          </view>
        </view>
      </view>
      <view v-else class="empty-content">
        <image src="../../static/examArena/examPk/scores_img_nonepk.png" class="ec-image" />
        <view class="btn" @click="openPopup">
          <image src="../../static/examArena/examPk/test_icon_pk.png" class="btn-icon" />
          <span>挑战同学</span>
        </view>
      </view>
    </view>
    <view v-if="currentIdx === 1 && !isMember" class="examPk-firstTab">
      <view class="empty-content">
        <image src="../../static/examArena/examPk/scores_img_nonepk.png" class="ec-image" />
        <view class="text" style="margin-top: 50rpx;">
          暂无数据
        </view>
      </view>
    </view>
    <!-- 我要pk -->
    <template v-if="currentIdx === 0">
      <view class="examPk-secondTab">
        <view class="secondTab-content">
          <view class="secondTab-content__info">
            <view v-if="currentStudent.id && subjectInfo.length" class="result-image">
              <image :src="squareImage(subjectInfo[0].result)" class="picture" />
            </view>
            <image src="../../static/examArena/examPk/exam_img_red.png" class="base-map" />
            <view class="first-text">
              {{ studentInfo.studentName[0] }}
            </view>
            <view class="text">
              {{ studentInfo.studentName }}
            </view>
          </view>
          <image src="../../static/examArena/examPk/exam_img_pkx.png" class="center-image" />
          <view v-if="currentStudent.id" class="secondTab-content__info">
            <view v-if="subjectInfo.length" class="result-image">
              <image :src="oppositionImage(subjectInfo[0].result)" class="picture" />
            </view>
            <image src="../../static/examArena/examPk/exam_img_blue.png" class="base-map" />
            <view class="first-text">
              {{ currentStudent.name[0] }}
            </view>
            <view class="text">
              {{ currentStudent.name }}
            </view>
          </view>
          <view v-else class="secondTab-content__info">
            <image src="../../static/examArena/examPk/exam_img_blue_wenhao.png" class="base-map" />
            <view class="text">
              挑战我，我看行
            </view>
          </view>
        </view>
        <!-- PK结果 -->
        <view v-if="subjectInfo.length" class="secondTab-List">
          <view v-for="(item, index) in subjectInfo" :key="index" class="item">
            <view class="line-section left">
              <view class="topbox">
                <view v-if="showScore" class="count">
                  {{ item.score || '0' }}
                </view>
                <view class="result">
                  <view class="text">
                    {{ item.result }}
                  </view>
                  <image :src="subjectIcons(item.result)" class="picture" />
                </view>
              </view>
              <view class="line">
                <u-line-progress :percentage="item.myRatio" height="8" :show-text="false" active-color="#ff5f2e" />
              </view>
            </view>
            <view class="center-section">
              <image src="../../static/examArena/examPk/exam_img_subject.png" class="picture" />
              <view class="text">
                {{ item.subject }}
              </view>
            </view>
            <view class="line-section right">
              <view class="topbox" />
              <view class="line">
                <u-line-progress :percentage="item.targetRatio" height="8" :show-text="false" active-color="#ff5f2e" />
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="examPk-fotterButton">
        <view class="private" @click="handlePrivate">
          隐私
        </view>
        <view class="btn" @click="openPopup">
          马上去挑战同学
        </view>
      </view>
    </template>
    <!-- 说明 -->
    <view class="examPk-explain" @click="showPopup(2, { mode: 'center' })">
      <u-icon name="question-circle-fill" color="#939393" size="40rpx" />
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" bg-color="transparent">
      <view v-if="popup.type === 1" class="class-popup">
        <view class="class-popup__title">
          选择班级内要挑战的人
        </view>
        <u-radio-group v-model="currentID" class="class-popup__list" @change="groupChange">
          <scroll-view scroll-y="true" style="height: 550rpx">
            <view v-for="(item) in classStudents" :key="item.id" class="list-cell" @click="groupChange(item.id)">
              <span>{{ item.name }}</span>
              <u-radio :key="item.id" :name="item.id" active-color="#ffbe00" />
            </view>
          </scroll-view>
        </u-radio-group>
        <view class="class-popup__fixed">
          <view class="btn default" @click="closePopup">
            考虑一下
          </view>
          <view class="btn orangeColor" @click="submit">
            确定挑战
          </view>
        </view>
      </view>
      <view v-if="popup.type === 2" class="prompt-popup">
        <view class="prompt-popup__content">
          <view class="title">
            PK说明
          </view>
          <view class="text">
            <view>对比为正值：</view>
            <view class="text-list">
              <view v-for="(item, index) in winList" :key="index" class="text-list__item">
                {{ item }}
              </view>
            </view>
            <view>对比为负值：</view>
            <view class="text-list">
              <view v-for="(item, index) in failList" :key="index" class="text-list__item">
                {{ item }}
              </view>
            </view>
          </view>
          <view class="btn" @click="closePopup">
            我知道了
          </view>
        </view>
      </view>
      <view v-if="popup.type === 3" class="prompt-popup">
        <view class="prompt-popup__content">
          <view class="title">
            温馨提示
          </view>
          <view class="text">
            <view>今日免费使用次数剩余{{ ticketsInfo.leftFreeChance }}次，明天自动恢复为3次。</view>
          </view>
          <view class="btn" @click="immediateUse">
            立即使用
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import ticket from './ticket.js'
import { nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { Tabs: tabs },
  mixins: [ticket],
  data() {
    return {
      virtualGoodCode: '2003',
      briefList: { papers: [] },
      bar: [
        { name: '我要PK', value: 0 },
        { name: 'PK我的', value: 1 },
      ],
      inactiveStyle: {
        color: '#939393',
      },
      currentIdx: 0,
      popup: {
        show: false,
        mode: 'bottom',
        overlay: true,
        type: null,
        style: '',
      },
      comparedRecord: [], // pk记录
      classStudents: [], // 学生弹层列表数据
      currentStudent: {}, // 当前选择的学生
      studentStorage: {},
      currentID: '',
      isPkStatus: 1, // pk开关状态 1开2关
      subjectInfo: [],
      winMap: ['略胜', '大胜', '胜利'],
      failMap: ['惜败', '失败', '完败'],
      winList: ['0: 平手', '0-5%: 略胜', '5-15%: 胜利', '15-100%: 大胜'],
      failList: ['0: 平手', '0-5%: 惜败', '5-15%: 失败', '15-100%: 完败'],
      icons: {
        win: require('../../static/examArena/examPk/exam_icon_sheng.png'),
        fail: require('../../static/examArena/examPk/exam_icon_bai.png'),
        draw: require('../../static/examArena/examPk/exam_icon_ping.png'),
      },
      imgs: {
        win: require('../../static/examArena/examPk/exam_img_sheng.png'),
        fail: require('../../static/examArena/examPk/exam_img_bai.png'),
        draw: require('../../static/examArena/examPk/exam_img_ping.png'),
      },
      navigatorYinsiButtonPic: 'data:image/png;base64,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',
      navigatorWenhaoButtonPic: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAABJJJREFUWEfNV1toXFUUXfsmNKmoRRIRRZtafAY/tFpsnHPuTHE+xI9KFR+orfohvrD+tP6otOILrH5YwYKCooi0vrBFfEDU5O4z+KjGL1N811ofxSSlPmpSMnebPZwJN7f3zh1bPzwwMPec/Vhnn733WYfQ5iiVSscQUZWIrgZwBoBeAD1efRzAGICvRGSriAzWarU/2jFNRUJhGJ4tIncCuAbAcUXyfn0fgC1E9GQURTtb6bQEEIbhg975sSkjBwHsJaK9Oi8iJwDQ37yU3O8exL15IHIBGGMiIrIJxRER2Q7gHefcx1kGjTEXAriEiFYAWNKUERF2zoVZOpkArLW/+TNWnT1E9MTY2Nim0dFR3Xnh6O/vn9fb27tGRO4CcLJXGGPm49PKhwCw1n4PYJEPLYvIzbVa7ctCrxkCpVLpTCJ6JhHJXcx8alJ0DgBr7csArvTO73fObTgcx2kdY8wGIlrv519h5quaMrMAfMLdowtE9EIURTfkOTfGnE9ES4joXBFZLCI/APh1YmLi4bxjCsPweRFZ7e0/FEVRIzEbAHypfQRAs31PHMelWq22OwuAtXYTAC3LrKHJ+Qgzb0svlkqlhUEQ1HxOaHUs0xJtALDWPjVTVrd5dOuiKHosJ8uTofwbwNde7nQA8/3/A0EQVIeHhz9M2wjDcK2IbPTzm5n5dqpWqwumpqY0hAsAjIyPjw9khTEMw4tERHegR/R2EARrhoaGvtHvSqWyqF6vP6d/vXHHzMkSbkxrdfT09CgwLdH9XV1dfWSMWaVn7hU3MvPdOaFXBzf6BF3unBtKyllrTwSggI4CsJuZ+3LsPApgnbezmqy1rwK4Is9w00iiPL9l5tNyjI8AOE/XmDmzxxhjKkT0gdd/TQE0lQ4yc1dOckFLSbuunkBWefoI/Oz1v2Dmc/JsWWunfNv+XAFotp8C4EdmXpinVDSfrHUiejqKoltaAJj1qQD+0nMjok+jKFpa5CinOm4iomebayJygXPuszxbYRjuUBkAB44YQLlcXh7H8fvemXKC65n53VYbSQM47CMol8tL4zj+xDvbKSKrWu08kdBzjqCtJEzvqFKpHD09Pb2DiM7yayuZ+Y12jjCdhFsAKM1SYrEs765PG042JgBzLphWIJQzEJG2fR1btRGtJKLXPYC2b0Br7a0zLGiz17vDOaftvHAkq0VELiclm0EQaCtWvpfbitOWE31Bl4bTnTELSaoV74vjuO9fXUZpo9p8mPmXwm17gczLSNcyruNqEQsyxqwnIu2Ou5S4OufebAVE2VEQBIOZ17EHoQy4QUhakchEKf0E4CT/XZiESZJLRHMJSdNoUkhEWiaktfbFGT5wnQe81jn3eF4EUok3hyFnkdJZRqzXdL1evy+LHQ0MDMzv7OxUdvSniGzLSkJlQR0dHQ80qZi+ntLMOI+WzzLj/5CWH8KINWK5D5MkQ/ah1Y75noi8lVdy/q6/dIYOXJx8mLRqVP/fp1kzoRKP02s9b2yn7PfPvKBfOuLHadKTktfJyckVRHQZgMU5z/PvNCG7u7u3Dw4OKojC8Q+/pmFEikt0zQAAAABJRU5ErkJggg==',
    }
  },
  computed: {
    showScore() {
      return this.config.score === 2 && this.config.scoreType === 2
    },
  },
  async onLoad() {
    this.getBrief()
    this.getComparedRecord()
    this.getClassStudents()
    this.getMyTickets()
    this.getSwitchData()
    // this.showRightButton();
  },
  methods: {
    showRightButton() {
      // #ifdef H5
      if (this.isHFSApp) {
        nativeBridge.registerHandler('showPromptPopup', () => {
          this.showPopup(2, { mode: 'center' })
          this.reportEventParams('ks_ksjjc_Byinsi')
        })
        nativeBridge.registerHandler('goExportPage', () => {
          this.reportEventParams('ks_ksjjc_Bwenhao')
          nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 70, data: { examId: `${this.options.examId}` } }))
        })
        // picHeight: 一倍图的高度
        const buttons = [
          { picture: this.navigatorYinsiButtonPic, text: '', actionName: 'goExportPage()', picHeight: 32 },
          { picture: this.navigatorWenhaoButtonPic, text: '', actionName: 'showPromptPopup()', picHeight: 16 },
        ]
        nativeBridge.callHandler('rightButton', JSON.stringify(buttons))
      }
      // #endif
    },
    /* 立即使用 */
    immediateUse() {
      this.currentIdx = 0
      this.handlePKApi(this.studentStorage)
      this.closePopup()
    },
    handlePrivate() {
      uni.navigateTo({
        url: `/pages/examArena/privacy?examId=${this.options.examId}`,
        events: {
          updateSwitch: () => {
            this.getSwitchData()
          },
        },
      })
    },
    groupChange(id) {
      this.currentID = id || ''
    },
    subjectClick(item) {
      this.currentIdx = item.value
    },
    openPopup() {
      if (this.classStudents.length === 0)
        return uni.showToast({ title: '暂无同学可供选择，无法进行PK', icon: 'none' })
      if (this.isPkStatus === 2)
        return uni.showToast({ title: '抱歉无法PK其他同学，因为您在隐私中已开启“不让别人PK我”', icon: 'none' })
      this.showPopup(1, { mode: 'bottom' })
    },
    submit() {
      if (!this.currentID)
        return uni.showToast({ title: '请先选择班级内要挑战的人', icon: 'none' })
      this.closePopup()
      this.currentIdx = 0
      const param = this.classStudents.find(item => item.id === this.currentID) || {}
      this.handlePK(param)
    },
    /* pk流程 */
    async handlePK(item) {
      this.studentStorage = item
      if (item.alreadyPk) {
        this.currentIdx = 0
        return this.handlePKApi(item)
      }
      if (this.ticketsInfo.leftFreeChance > 0)
        return this.showPopup(3, { mode: 'center' })
      return uni.navigateTo({
        url: `/pages/growth/exchange${uni.$u.queryParams({ examId: this.options.examId, virtualGoodCode: this.virtualGoodCode })}`,
        events: {
          exchangeTicketCallBack: () => {
            item.alreadyPk = true
            this.handlePKApi(item)
          },
        },
      })
    },
    // 获取pk结果
    async handlePKApi(item) {
      this.currentStudent = item
      const res = await uni.$http.post(`/v2/exam/${this.options.examId}/students/${item.id}/comparison`, { payerType: 5 })
      // eslint-disable-next-line array-callback-return
      const data = res.data.subjects.filter((v) => {
        const findObj = this.briefList.papers.find(m => m.subject === v.subject)
        if (findObj) {
          v.subject = v.subject.slice(0, 2)
          v.score = findObj.scoreS
          return v
        }
      })
      this.subjectInfo = [{ ...res.data.allSubject, subject: '总分', score: this.briefList.scoreS }, ...data]
      this.getMyTickets()
    },
    /* 获取pk开关状态 */
    async getSwitchData() {
      const res = await uni.$http.get(`/v2/exam/${this.options.examId}/comparison/switch`, {}, { custom: { loading: false, error: false } })
      this.isPkStatus = res.data.status
    },
    /* 获取班级学生信息 */
    async getClassStudents() {
      const res = await uni.$http.get(`/v2/exam/${this.options.examId}/class-students-info?withPkInfo=${true}`)
      this.classStudents = res.data.filter(item => item.id !== this.userInfo.linkedStudent.id)
    },
    /* 获取pk记录 */
    async getComparedRecord() {
      const res = await uni.$http.get(`/v2/exam/${this.options.examId}/compared-record`)
      this.comparedRecord = res.data.record
    },
    /* 获取学科 */
    async getBrief() {
      const res = await uni.$http.get(`/v3/exam/${this.options.examId}/brief`)
      this.briefList = res.data
    },
    reportEventParams(event) {
      // #ifdef H5
      if (!event || typeof event !== 'string')
        return
      nativeBridge.callHandler('UmengEventParams', event)
      // #endif
    },
    showPopup(type, params = {}) {
      this.popup = { ...this.popup, show: true, type, ...params }
    },
    closePopup() {
      this.popup = { ...this.popup, type: null, show: false }
    },
    /* 处理图片 */
    subjectIcons(val) {
      switch (true) {
        case this.winMap.includes(val):
          return this.icons.win
        case this.failMap.includes(val):
          return this.icons.fail
        default:
          return this.icons.draw
      }
    },
    squareImage(val) {
      switch (true) {
        case this.winMap.includes(val):
          return this.imgs.win
        case this.failMap.includes(val):
          return this.imgs.fail
        default:
          return this.imgs.draw
      }
    },
    oppositionImage(val) {
      switch (true) {
        case this.winMap.includes(val):
          return this.imgs.fail
        case this.failMap.includes(val):
          return this.imgs.win
        default:
          return this.imgs.draw
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.examPk {
  min-height: 100vh;
  background-color: #ffffff;
  padding: 20rpx 0;
  position: relative;
  &-sticky {
    background-color: #fff !important;
    border-bottom: 1rpx solid #E6E6E6;
    ::v-deep .u-tabs__wrapper__nav__item {
      width: 50% !important;
    }
  }
  .examPk-firstTab {
    width: 100%;
    .list-content {
      width: 100%;
      .item {
        width: 100%;
        height: 140rpx;
        border-bottom: 1rpx solid #E6E6E6;
        display: flex;
        justify-content: space-between;
        padding: 0 20rpx;
        align-items: center;
        .item-left {
          display: flex;
          flex-direction: column;
          height: 100%;
          justify-content: space-evenly;
          .name {
            font-size: 32rpx;
            font-weight: 400;
          }
          .time {
            font-size: 32rpx;
            color: #999999;
          }
        }
        .item-right {
          width: 160rpx;
          height: 60rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 40rpx;
          background-color: #F05233;
          color: #fff;
          font-size: 32rpx;
        }

      }
    }
    .empty-content {
      width: 100%;
      min-height: 500rpx;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      align-items: center;
      margin-top: 100rpx;
      .ec-image {
        width: 320rpx;
        height: 240rpx;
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
        background-color:#f4674c;
        border-radius: 106rpx;
        margin: 0 auto 12rpx;
        .btn-icon {
          width: 32rpx;
          height: 32rpx;
          margin-right: 20rpx;
        }
      }
      .text {
        width: 100%;
        text-align: center;
        font-size: 32rpx;
        color: #333;
      }
      .orangeColor {
        margin-top: 50rpx;
        background: linear-gradient(225deg,#ffc749, #ffba1d);
      }
    }
  }
  .examPk-secondTab {
    width: 100%;
    padding-bottom: 140rpx;
    .secondTab-content {
      width: 100%;
      display: flex;
      height: 400rpx;
      justify-content: space-between;
      align-items: center;
      padding: 20rpx;
      &__info {
        flex: 1;
        position: relative;
        display: flex;
        justify-content: center;
        .base-map{
          width: 160rpx;
          height: 160rpx;
        }
        .first-text {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%,-50%);
          font-size: 32rpx;
          color: #333;
        }
        .text {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
          bottom: -60rpx;
          font-size: 32rpx;
          color: #333;
          width: 100%;
          text-align: center;
        }
        .result-image {
          width: 70rpx;
          height: 70rpx;
          position: absolute;
          right: 20%;
          z-index: 1;
          .picture {
            width: 100%;
            height: 100%;
          }
        }
      }
      .center-image {
        width: 129rpx;
        height: 59rpx;
      }
    }
    .secondTab-List{
      width: 100%;
      .item {
        width: 100%;
        display: flex;
        padding: 0 40rpx;
        position: relative;
        margin-top: 40rpx;
        .line-section {
          width: calc(100% - 30rpx);
          .topbox {
            height: 60rpx;
            display: flex;
            .count {
              font-size: 28rpx;
              color: #333;
              padding: 0 10rpx 0 20rpx;
              display: flex;
              align-items: center;
            }
            .result {
              position: relative;
              width: 120rpx;
              display: flex;
              align-items: center;
              .text {
                position: absolute;
                top: 15%;
                left: 45%;
                font-size: 28rpx;
                color: #fff;
                z-index: 1;
              }
              .picture {
                position: absolute;
                left: 0;
                right: 0;
                width: 120rpx;
                height: 50rpx;
              }
            }
          }
        }
        .left {
          margin-right: 28rpx;
          .line {
            transform:scaleX(-1)
          }
        }
        .right {
          margin-left: 28rpx;
        }
        .center-section {
          width: 60rpx;
          height: 70rpx;
          position: absolute;
          left: 50%;
          top: 90%;
          transform: translate(-50%, -50%);
          z-index: 1;
          .picture {
            width: 100%;
            height: 100%;
          }
          .text {
            width: 100%;
            position: absolute;
            left: 50%;
            top: 40%;
            transform: translate(-50%,-50%);
            font-size: 24rpx;
            color: #fff;
            text-align: center;
          }
        }
      }
      .empty-image {
        width: 100%;
        margin-top: 100rpx;
        display: flex;
        flex-direction: column;
        align-items: center;
        font-size: 32rpx;
        color: #b5b5b5;
        .pl-image {
          width: 320rpx;
          height: 240rpx;
          margin-bottom: 40rpx;
        }
      }
    }
    .share {
      width: 100%;
      display: flex;
      justify-content: center;
      .btn {
        width: 300rpx;
        margin-left: 5%;
        height: 70rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
        font-weight: 500;
        color: #ffffff;
        background: linear-gradient(225deg,#ffc749, #ffba1d);
        border-radius: 106rpx;
        margin: 100rpx 0 0 0;
      }
    }
  }
  &-fotterButton {
    width: 100%;
    position: fixed;
    bottom: env(safe-area-inset-bottom);
    height: 140rpx;
    background-color: #fff;
    padding: 0 28rpx;
    display: flex;
    align-items: center;
    z-index: 9999;
    .private {
      margin-right: 20rpx;
      padding: 18rpx 64rpx;
      border: 2rpx solid #f6f6f6;
      border-radius: 58rpx;
      font-size: 32rpx;
      color: #939393;
    }
    .btn {
      width: 100%;
      flex: 1;
      height: 84rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      font-weight: 500;
      color: #ffffff;
      background: linear-gradient(225deg,#ec6d43, #f05031);
      border-radius: 106rpx;
    }
  }
  &-explain {
    position: fixed;
    top: 100rpx;
    right: 10rpx;
    padding: 20rpx;
    z-index: 9999;
  }
}
.class-popup {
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
  &__list {
    width: 100%;
    max-height: 700rpx;
    padding-bottom: 140rpx;
    display: flex;
    flex-direction: column;
    padding: 20rpx;
    padding-bottom: 180rpx;
    .list-cell {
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
  &__fixed {
    width: 100%;
    position: absolute;
    bottom: 0;
    height: 140rpx;
    background-color: #fff;
    display: flex;
    justify-content: space-evenly;
    align-items: center;
    padding: 0 20rpx;
    .btn {
      width: 45%;
      height: 84rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      font-weight: 500;
      margin: 0 auto 12rpx;
    }
    .default {
      background-color: transparent;
      border: 2rpx solid #afacab;
      color: #afacab;
    }
    .orangeColor {
      background: linear-gradient(225deg,#ffc749, #ffba1d);
      color: #ffffff;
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
      &-list {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        margin: 10rpx auto 40rpx;
        &:last-child {
          margin-bottom: 0;
        }
        &__item {
          margin-right: 30rpx;
          font-size: 28rpx;
          color: #939393;
          &:last-child {
            margin-right: 0;
          }
        }
      }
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
      background: linear-gradient(225deg,#ec6d43, #f05031);
      border-radius: 106rpx;
      margin: 0 auto 12rpx;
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
