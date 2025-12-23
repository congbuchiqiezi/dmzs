<template>
  <view class="improve">
    <u-sticky style="top:0; background: #fff">
      <u-tabs :list="briefList.papers || []" :current="currentSubjectIndex" key-name="subject" :line-width="tabsStyle.lineWidth" :line-height="tabsStyle.lineHeight" :line-color="tabsStyle.lineColor" :inactive-style="tabsStyle.inactiveStyle" :active-style="tabsStyle.activeStyle" :item-style="tabsStyle.itemStyle" @change="subjectClick" />
      <u-gap height="8rpx" bg-color="#fff" />
    </u-sticky>
    <u-gap height="28rpx" bg-color="#f6f6f6" />
    <view class="improve-tab">
      <view v-for="item in questionTabs" :key="item.value" class="improve-tab__item" @click="questionClick(item)">
        <view v-if="item.value === currentTab" class="bg" :style="{ justifyContent: item.value === 'wrong' ? 'flex-start' : 'flex-end' }">
          <image
            class="image"
            :src="`${tabImage[item.value]}`"
          />
        </view>
        <view class="text" :class="{ active: item.value === currentTab }">
          {{ item.name }}
        </view>
      </view>
    </view>
    <view class="improve-gap" />
    <view v-if="examQuestionDetail.questionList" class="improve-questions" :class="currentTab === 'all' ? 'all' : 'wrong'">
      <view class="questions-list">
        <view v-for="(item, index) in currentTab === 'all' ? allQuestion : wrongQuestions" :key="item.id" class="questions-list__item" @click="topicDetail(index, item)">
          <template v-if="item.id.includes('openVIP')">
            <template v-if="!isHavaOriginalPaper">
              <view class="questions-no-paper single">
                <view class="tips">
                  若您有原卷，请
                  <view class="tips-emphasize" @click.stop="customerService">
                    联系客服
                  </view>
                </view>
              </view>
            </template>
            <template v-else>
              <view class="placeholder">
                <image
                  class="placeholder-img"
                  :src="getQuestionPlaceholder(item.index)"
                  mode="widthFix"
                />
                <view class="placeholder-btn-continar">
                  <view class="btn" @click.stop="openVip('ks_ctdz_ctlb_ljkt_pay')">
                    <view class="text">
                      开通VIP，立即查看
                    </view>
                  </view>
                </view>
              </view>
            </template>
          </template>
          <template v-else>
            <view class="title">
              <view class="info">
                <view class="num">
                  {{ item.name }}
                </view>
                <view v-if="item.level" class="hard">
                  <view class="text">
                    {{ levelTextMap[item.level] }}
                  </view>
                  <view class="grade">
                    <image v-if="item.level === 1" class="star" src="./static/exam_question_level_star_gray.png" />
                    <view v-else class="star-content">
                      <image v-for="index in item.level" :key="item.id + index" class="star" src="./static/exam_question_level_star_yellow.png" />
                      <image v-for="index in 5 - item.level" :key="`${item.id}-${index}`" class="star" src="./static/exam_question_level_star_gray.png" />
                    </view>
                  </view>
                </view>
              </view>
              <view class="right">
                <view>
                  <view v-if="item.additionalType === 2" class="additional">
                    附加题
                  </view>
                  <view v-if="item.additionalType === 3" class="additional">
                    选做题
                  </view>
                </view>
                <view>
                  <view v-if="item.notSelect" class="score">
                    未选
                  </view>
                  <view v-else class="score">
                    <view class="score-my">
                      {{ (config.score === 2 && config.scoreType === 2) ? `${item.score}分/` : '' }}
                    </view>
                    <view class="score-total">
                      共{{ item.manfen }}分
                    </view>
                  </view>
                </view>
              </view>
            </view>
            <LoadImage v-if="item.pictures.length" class="questions-img" :src="item.pictures && item.pictures[0] || ''" max-height="340rpx" />
            <view v-else class="questions-no-paper" :class=" index > 0 ? 'single' : ''">
              <template v-if="index === 0">
                <view class="title">
                  温馨提示
                </view>
                <view class="content">
                  <text class="content-emphasize">
                    学校暂未上传原卷，
                  </text>
                  若您有原卷可联系客服上传以便开展【错题订正】。所提供原卷一旦被采用，将有礼品相送。
                </view>
                <view class="customer-service" @click="customerService">
                  <view class="customer-service-text">
                    联系客服
                  </view>
                </view>
              </template>
              <template v-else>
                <view class="tips">
                  若您有原卷，请
                  <view class="tips-emphasize" @click="customerService">
                    联系客服
                  </view>
                </view>
              </template>
            </view>
          </template>
          <view v-if="!item.readStatus && currentTab === 'wrong'" class="red-point" />
        </view>
      </view>
    </view>
    <view class="improve-bottom-placeholder" :class="{ noVip: showOpenVipBanner }" />
    <view v-if="!isHFSApp" class="export help" @click="handleHelp">
      <text>使用\n帮助</text>
    </view>
    <view class="export" @click="handleExport">
      <!-- <image v-if="receiveSuccess" class="export-gif" :src="`${resourceUrl}gif_dz.gif`" /> -->
      <text>导出\n错题</text>
    </view>
    <view v-if="showOpenVipBanner" class="improve-open-vip">
      <view class="improve-open-vip__container">
        <image
          class="background"
          src="./static/open_vip_background.png"
          mode="widthFix"
        />
        <view class="content">
          <view class="content-container">
            <image
              class="content-container-img"
              src="./static/icon_open_vip.png"
            />
            <image
              class="content-container-text"
              src="./static/open_vip_text.png"
            />
            <view class="content-container-btn" @click="openVip('ks_ctdz_ljkt_pay')">
              <view class="content-container-btn__text">
                立即开通
              </view>
            </view>
            <view class="content-container-close" @click="closeOpenVip">
              <image
                class="content-container-close__img"
                src="./static/icon_open_vip_close.png"
              />
            </view>
          </view>
        </view>
      </view>
    </view>
    <u-popup :show="showUserHelper" mode="bottom" :round="22" @close="userHelperClose">
      <view class="improve-user-helper">
        <scroll-view class="content" scroll-y @touchmove.stop.prevent>
          <image
            class="content-img"
            src="./static/use-helper.png"
            mode="widthFix"
          />
          <view class="content-close" @click="userHelperClose">
            <view class="content-close-btn">
              <view class="content-close-btn__text">
                我知道了
              </view>
            </view>
          </view>
        </scroll-view>
        <view class="title">
          <image
            class="title-image"
            src="./static/use-helper-title.png"
            mode="widthFix"
          />
        </view>
        <view class="close" @click="userHelperClose">
          <image
            class="close-img"
            src="./static/user_helper_close.png"
          />
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import loadImage from '../components/loadImage.vue'
import { isHFSApp, isHFSStudent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { LoadImage: loadImage },
  data() {
    return {
      currentSubjectIndex: 0,
      tabsStyle: {
        lineWidth: '30rpx',
        lineHeight: '6rpx',
        lineColor: '#00C196',
        inactiveStyle: {
          color: '#939393',
          fontSize: '30rpx',
        },
        activeStyle: {
          color: '#00C196',
          fontWeight: '500',
          fontSize: '30rpx',
        },
        itemStyle: {
          height: '76rpx',
          padding: '0 20rpx',
        },
      },
      resourceUrl: `${feConfig.resourceUrl}/images/`,
      options: {},
      config: {},
      briefList: {},
      examPaper: {},
      examQuestionDetail: {
        show: 1,
      },
      currentPaper: {},
      currentTab: 'wrong',
      tabImage: {
        wrong: require('./static/icon_tab_left.png'),
        all: require('./static/icon_tab_right.png'),
      },
      levelTextMap: {
        1: '暂不推荐',
        3: '拔高·推荐',
        5: '必练·推荐',
      },
      questionPlaceholders: [
        require('./static/image_question_placeholder1.png'),
        require('./static/image_question_placeholder2.png'),
        require('./static/image_question_placeholder3.png'),
      ],
      userCloseOpenVipBanner: false,
      showUserHelper: false,
      receiveSuccess: false,
      navigatorHelpButtonPic: 'data:image/png;base64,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',
      navigatorExportButtonPic: 'data:image/png;base64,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',
    }
  },
  computed: {
    isHFSStudent() {
      return isHFSStudent()
    },
    isHFSApp() {
      return isHFSApp()
    },
    isMiniProgram() {
      return isMiniProgram()
    },
    questionTabs() {
      return [{ name: `我的错题(${this.examQuestionDetail.wrongCount || 0})`, value: 'wrong' }, { name: `全卷试题(${this.examQuestionDetail.qCount || 0})`, value: 'all' }]
    },
    allQuestion() {
      if (this.examQuestionDetail.show || this.isHFSStudent) {
        return this.examQuestionDetail.questionList || []
      }

      const questionList = JSON.parse(JSON.stringify(this.examQuestionDetail.questionList || []))
      const leftCount = this.examQuestionDetail.qCount - this.examQuestionDetail.questionList.length
      for (let index = 0; index < leftCount; index++) {
        questionList.push({
          id: `openVIP${index}`,
          index,
        })
      }
      return questionList
    },
    wrongQuestions() {
      if (this.examQuestionDetail.show || this.isHFSStudent) {
        return this.allQuestion.filter(v => v.isWrong === 1) || []
      }

      const questionList = JSON.parse(JSON.stringify(this.examQuestionDetail.questionList || []))
      const leftCount = this.examQuestionDetail.wrongCount - this.examQuestionDetail.questionList.length
      for (let index = 0; index < leftCount; index++) {
        questionList.push({
          id: `openVIP${index}wrong`,
          index,
          readStatus: 0,
        })
      }
      return questionList
    },
    showPaper() {
      return this.examQuestionDetail.show
    },
    questionItem() {
      return this.currentTab === 'all' ? this.allQuestion[0] : this.wrongQuestions[0]
    },
    showVip() {
      return !this.showPaper
    },
    showOpenVipBanner() {
      return !this.userCloseOpenVipBanner && !this.examQuestionDetail.show && !this.isHFSStudent
    },
    isHavaOriginalPaper() {
      return this.examQuestionDetail.questionList.length && this.examQuestionDetail.questionList[0].pictures
    },
  },
  async onLoad(options) {
    this.options = options

    const shieldConfig = uni.getStorageSync('shieldConfig')
    const examConfigs = shieldConfig.examConfigs.find(v => +v.examId === +options.examId) || {}
    this.config = Object.assign({}, shieldConfig, examConfigs)

    this.receiveTicket()
    await this.init()
    this.showRightButton()
  },
  methods: {
    async receiveTicket() {
      if (!this.options.received)
        return
      const params = { code: '2023', func: this.options.received }
      await uni.$http.post('/v3/grow/receive/func-ticket', params, { custom: { loading: false, error: false } })
      this.receiveSuccess = true
      await uni.$u.sleep(3000)
      this.receiveSuccess = false
    },
    showRightButton() {
      // #ifdef H5
      if (this.isHFSApp) {
        nativeBridge.registerHandler('showUserHelper', () => {
          this.showUserHelper = !this.showUserHelper
          this.reportEventParams('ks_ctdz_Bsyzn')
        })
        nativeBridge.registerHandler('goExportPage', () => {
          // const target = `${location.origin}/pages/export/index?examId=${this.options.examId}&type=1`;
          this.reportEventParams('ks_ctdz_Bdcdz')
          nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 60, data: { examId: `${this.options.examId}&type=1` } }))
        })
        // picHeight: 一倍图的高度
        const buttons = [
          { picture: this.navigatorExportButtonPic, text: '', actionName: 'goExportPage()', picHeight: 34 },
          { picture: this.navigatorHelpButtonPic, text: '', actionName: 'showUserHelper()', picHeight: 34 },
        ]
        nativeBridge.callHandler('rightButton', JSON.stringify(buttons))
      }
      // #endif
    },
    handleExport() {
      // #ifdef H5
      if (isHFSApp()) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 60, data: { examId: `${this.options.examId}&type=1` } }))
      }
      const target = `/pages/export/index?examId=${this.options.examId}&type=1`
      uni.navigateTo({ url: target })
      // #endif
    },
    handleHelp() {
      this.showUserHelper = !this.showUserHelper
    },
    subjectClick(item) {
      if (this.currentPaper.paperId !== item.paperId) {
        this.currentPaper = item
        this.init(true)
      }
    },
    questionClick(item) {
      this.currentTab = item.value
    },
    getQuestionPlaceholder(index) {
      const placeholderIndex = index % 3
      return this.questionPlaceholders[placeholderIndex]
    },
    topicDetail(index, item) {
      if (item.id.includes('openVIP')) {
        return
      }

      const improveReadedList = uni.getStorageSync('improveReadedList') || []
      if (improveReadedList.findIndex(v => v === item.id) === -1) {
        improveReadedList.push(item.id)
        uni.setStorageSync('improveReadedList', improveReadedList)
      }

      this.examQuestionDetail.questionList = this.examQuestionDetail.questionList.map((v) => {
        const index = improveReadedList.findIndex(item => item === v.id)
        v.readStatus = index > -1
        return v
      })

      uni.setStorageSync('topicDetailSend', { index, questionList: this.currentTab === 'all' ? this.allQuestion : this.wrongQuestions })
      // #ifdef H5
      if (this.isHFSApp) {
        const target = `${location.origin}/improvePages/topicDetail?subject=${this.currentPaper.subject}&showVip=${this.showVip}&examId=${this.options.examId}`
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 1, target }))
      }
      if (this.isMiniProgram) {
        return uni.navigateTo({
          url: `/improvePages/topicDetail?subject=${this.currentPaper.subject}&showVip=${this.showVip}&examId=${this.options.examId}&config=${this.options.config}`,
        })
      }
      uni.navigateTo({
        url: `/improvePages/topicDetail?subject=${this.currentPaper.subject}&showVip=${this.showVip}&examId=${this.options.examId}`,
      })
      // #endif
    },
    openVip(eventId) {
      if (this.isHFSApp) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 8, eventId, data: { eventId } }))
      }
      else if (this.isMiniProgram) {
        const target = '/uni_modules/yjj-fe-uni-module/memberPages/member/member'
        return jWeixin.miniProgram.navigateTo({ url: target })
      }
      else {
        return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
    },
    closeOpenVip() {
      this.userCloseOpenVipBanner = true
    },
    async init(flag) {
      const examId = this.options.examId
      if (!flag) {
        await this.getExamBriefList(examId)
        let index = 0
        if (this.options.paperId) {
          index = this.briefList.papers.findIndex((item) => {
            return item.paperId === this.options.paperId
          })
        }
        this.currentSubjectIndex = index !== -1 ? index : 0
        this.currentPaper = { ...this.briefList.papers[this.currentSubjectIndex], index: this.currentSubjectIndex } || {}
      }

      if (this.briefList.papers && this.briefList.papers.length) {
        const { paperId, pid } = this.currentPaper || this.briefList.papers[0]
        await this.getExamPaper(examId, paperId, pid)
        await this.getExamQuestionDetail(examId, paperId)
      }
    },
    // 获取一场考试的简要信息
    async getExamBriefList(examId) {
      const res = await uni.$http.get(`/v3/exam/${examId}/brief?withSubPapers=1`)
      this.briefList = res.data
      this.currentPaper = { ...this.briefList.papers[0], index: 0 } || {}
    },
    // 获取试题答题卡
    async getExamPaper(examId, paperId, pid) {
      const res = await uni.$http.get(`/v3/exam/${examId}/papers/${paperId}/answer-picture?pid=${pid}`)
      this.examPaper = res.data
    },
    // 获取一场考试科目题目分析详情
    async getExamQuestionDetail(examId, paperId) {
      const res = await uni.$http.get(`/v3/exam/${examId}/papers/${paperId}/question-detail`)
      res.data.questionList = res.data.questionList.map((v) => {
        v.hasVideo = v.knowledges.some(v => v.videos && v.videos.length)
        return v
      })
      this.examQuestionDetail = res.data

      const improveReadedList = uni.getStorageSync('improveReadedList') || []
      this.examQuestionDetail.questionList = this.examQuestionDetail.questionList.map((v) => {
        const index = improveReadedList.findIndex(item => item === v.id)
        v.readStatus = index > -1
        return v
      })
    },
    userHelperClose() {
      this.showUserHelper = false
    },
    customerService() {
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/pages/wechat/wechatService' })
      }
      // #endif
      window.open(feConfig.customerServiceLink)
    },
    reportEventParams(event) {
      // #ifdef H5
      if (!event || typeof event !== 'string')
        return
      nativeBridge.callHandler('UmengEventParams', event)
      // #endif
    },
  },
}
</script>

<style lang="scss" scoped>
.improve {
  min-height: 100vh;
  background: #f6f6f6;
  .line {
    position: absolute;
    left: 30rpx;
    bottom: 0;
    width: 720rpx;
    height: 1rpx;
    background-color: #E6E6E6;
  }
  &-tab {
    position: relative;
    background: #f6f6f6;
    height: 64rpx;
    margin: 0 28rpx;
    display: flex;

    &__item {
      flex: 1;
      height: 100%;
      background: rgba($color: #fff, $alpha: 0.3);
      border-radius: 26rpx 26rpx 0 0;
      display: flex;
      justify-content: center;
      align-items: center;

      .bg {
        display: flex;
        justify-content: flex-start;
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        pointer-events: none;

        .image {
          width: 374rpx;
          height: 64rpx;
        }
      }

      .text {
        z-index: 1;
        height: 36rpx;
        font-size: 26rpx;
        color: #939393;

        &.active {
          color: #333333;
        }
      }
    }
  }
  &-gap {
    margin: 0 28rpx;
    height: 14rpx;
    background: rgba($color: #fff, $alpha: 0.3);
  }
  &-questions {
    margin: -14rpx 28rpx 0 28rpx;
    background: #ffffff;
    padding-top: 22rpx;
    overflow: hidden;

    &.wrong {
      border-radius: 0 24rpx 24rpx 24rpx;
    }

    &.all {
      border-radius: 24rpx 0 24rpx 24rpx;
    }
  }
  .questions-list {
    padding: 0 12rpx;

    &__item {
      // overflow: hidden;
      padding-bottom: 10rpx;
      margin-bottom: 24rpx;
      background: #F6F6F6;
      position: relative;
      border-radius: 16rpx;

      .placeholder {
        position: relative;
        width: 100%;

        &-btn-continar {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          display: flex;
          justify-content: center;
          align-items: center;

          .btn {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 284rpx;
            height: 60rpx;
            background: rgba(51,51,51,0.40);
            border-radius: 30rpx;

            .text {
              display: flex;
              justify-content: center;
              align-items: center;
              width: 224rpx;
              height: 36rpx;
              font-size: 26rpx;
              color: #ffffff;
            }
          }
        }
        &-img {
          width: 100%;
        }
      }

      .title {
        padding: 20rpx 0 16rpx 0;
        margin: 0 22rpx;
        display: flex;
        justify-content: space-between;
        align-items: center;

        .info {
          display: flex;
          align-items: center;
          height: 100%;

          .num {
            height: 100%;
            font-size: 30rpx;
            color: #333333;
            display: flex;
            align-items: center;
          }

          .hard {
            font-size: 22rpx;
            color: #8A7B76;
            display: flex;
            align-items: center;
            margin-left: 20rpx;

            .text {
              margin-right: 10rpx;
              color: #939393;
            }
          }
        }

        .right {
          display: flex;
          align-items: center;
          justify-content: center;

          .additional {
            margin-right: 12rpx;
            width: 92rpx;
            height: 36rpx;
            border: 2rpx solid #00C196;
            border-radius: 8rpx;
            font-size: 22rpx;
            color: #00C196;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .score {
            font-size: 26rpx;
            color: #939393;
            display: flex;
            justify-content: baseline;
            align-items: baseline;

            &-my {
              font-size: 26rpx;
            }

            &-total {
              font-size: 22rpx;
            }
          }
        }

        .grade {
          display: flex;
          align-items: center;
          .star-content {
            display: flex;
            align-items: center;
          }
          .star {
            width: 22rpx;
            height: 22rpx;
            margin-right: 5rpx;
          }
        }
      }

      .statistics {
        font-size: 25rpx;
        color: #333333;
        line-height: 34.38rpx;
        background: #f9f9f9;
        border-radius: 12.5rpx;
        padding: 15rpx 30rpx;
        margin-bottom: 15rpx;
      }

      .questions-img {
        border-radius: 16rpx;
        margin: 0 10rpx;
      }

      .questions-no-paper {
        margin: 16rpx 10rpx 0 10rpx;
        padding: 26rpx 0 26rpx 0;
        min-height: 194rpx;
        border-radius: 16rpx;
        background: #fff;

        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;

        &.single {
          margin: 0 10rpx;
          padding: 0;
        }

        .title {
          width: 112rpx;
          height: 40rpx;
          font-size: 28rpx;
          color: #333333;

          display: flex;
          justify-content: center;
          align-items: center;
        }

        .content {
          margin-top: 8rpx;
          width: 528rpx;
          height: 108rpx;
          font-size: 26rpx;
          color: #939393;

          &-emphasize {
            color: #333333;
            font-weight: 500;
          }
        }

        .customer-service {
          margin: 30rpx 0 0 0;
          width: 198rpx;
          height: 56rpx;
          background: linear-gradient(225deg,#00e7b3, #00b78e);
          border-radius: 28rpx;

          display: flex;
          justify-content: center;
          align-items: center;

          &-text {
            font-size: 28rpx;
            color: #ffffff;

            display: flex;
            justify-content: center;
            align-items: center;
          }
        }

        .tips {
          display: flex;
          justify-content: center;
          align-items: center;

          width: 288rpx;
          height: 36rpx;
          font-size: 26rpx;
          color: #939393;

          &-emphasize {
            color: #00C196;
            font-weight: 500;
          }
        }
      }

      .red-point {
        position: absolute;
        top: -8rpx;
        right: -8rpx;
        width: 16rpx;
        height: 16rpx;
        background: #ff0000;
        border: 2rpx solid #ffffff;
        border-radius: 50%;
      }
    }
  }
  &-bottom-placeholder {
    height: calc(env(safe-area-inset-bottom) + 20rpx);

    &.noVip {
      height: calc(env(safe-area-inset-bottom) + 132rpx);
    }
  }

  &-open-vip {
    position: fixed;
    bottom: 0;
    left: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 112rpx;

    &__container {
      position: relative;
      width: 100%;
      height: 100%;

      .background {
        width: 100%;
      }

      .content {
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 100%;

        &-container {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          justify-content: center;
          align-items: center;

          &-img {
            width: 54rpx;
            height: 54rpx;
          }

          &-text {
            margin-left: 12rpx;
            width: 414rpx;
            height: 70rpx;
          }

          &-btn {
            margin-left: 38rpx;
            width: 154rpx;
            height: 60rpx;
            background: linear-gradient(225deg,#00e7b3, #00b78e);
            border-radius: 30rpx;
            display: flex;
            justify-content: center;
            align-items: center;

            &__text {
              width: 104rpx;
              height: 36rpx;
              font-size: 26rpx;
              font-weight: 500;
              color: #ffffff;
            }
          }

          &-close {
            position: absolute;
            top: 0;
            right: 0;
            padding: 10rpx 6rpx 20rpx 20rpx;

            &__img {
              width: 28rpx;
              height: 28rpx;
            }
          }
        }
      }
    }
  }

  &-user-helper {
    position: relative;
    height: 1150rpx;
    border-radius: 22rpx;
    overflow: hidden;

    .content {
      width: 100%;
      height: 100%;

      &-img {
        width: 100%;
      }

      &-close {
        width: 100%;
        height: 122rpx;
        background: #ffffff;
        display: flex;
        justify-content: center;
        align-items: center;

        &-btn {
          width: 332rpx;
          height: 74rpx;
          background: linear-gradient(225deg,#00e7b3, #00b78e);;
          border-radius: 38rpx;
          display: flex;
          justify-content: center;
          align-items: center;

          &__text {
            width: 120rpx;
            height: 42rpx;
            font-size: 30rpx;
            font-weight: 500;
            color: #ffffff;

            display: flex;
            justify-content: center;
            align-items: center;
          }
        }
      }
    }

    .title {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;

      &-image {
        width: 100%;
      }
    }

    .close {
      position: absolute;
      top: 0;
      right: 0;
      width: 78rpx;
      height: 76rpx;

      display: flex;
      justify-content: center;
      align-items: center;

      &-img {
        width: 38rpx;
        height: 36rpx;
      }
    }
  }

  .export {
    position: fixed;
    bottom: 150rpx;
    right: 30rpx;
    color: #FFFFFF;
    width: 100rpx;
    height: 100rpx;
    font-size: 26rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    background: #00C196;
    line-height: 30rpx;
    &-gif {
      position: absolute;
      top: -130rpx;
      left: -104rpx;
      width: 200rpx;
      height: 200rpx;
    }
    &.help {
      bottom: 260rpx;
    }
  }
}
</style>
