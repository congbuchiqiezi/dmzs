<template>
  <view class="topic-detail">
    <view class="topic-item">
      <view class="topic-item__title">
        <view class="info">
          <view class="num">
            {{ question.name }}
          </view>
          <view v-if="question.level" class="hard">
            <view class="text">
              {{ levelTextMap[question.level] }}
            </view>
            <view class="grade">
              <image v-if="question.level === 1" class="star" src="./static/exam_question_level_star_gray.png" />
              <view v-else class="star-content">
                <image v-for="index in question.level" :key="question.id + index" class="star" src="./static/exam_question_level_star_yellow.png" />
                <image v-for="index in 5 - question.level" :key="`${question.id}-${index}`" class="star" src="./static/exam_question_level_star_gray.png" />
              </view>
            </view>
          </view>
        </view>
        <view class="right">
          <view>
            <view class="additional">
              {{ getDifficultyText(question.difficulty) }}
            </view>
          </view>
          <view>
            <view v-if="question.notSelect" class="score">
              未选
            </view>
            <view v-else class="score">
              <view class="score-my">
                {{ (config.score === 2 && config.scoreType === 2) ? `${question.score}分/` : '' }}
              </view>
              <view class="score-total">
                共{{ question.manfen }}分
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="topic-item__img">
        <template v-if="question.pictures && question.pictures.length">
          <img v-for="(item, index) in question.pictures" :key="index" class="image" :src="item" alt="" @click="clickImg(question.pictures)">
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
    </view>
    <view class="topic-detail__tab">
      <u-tabs :list="tabs" key-name="name" :current="currentTab" :line-width="tabsStyle.lineWidth" :line-height="tabsStyle.lineHeight" :line-color="tabsStyle.lineColor" :inactive-style="tabsStyle.inactiveStyle" :active-style="tabsStyle.activeStyle" :item-style="tabsStyle.itemStyle" @change="tabsClick" />
    </view>
    <view class="topic-detail__answer">
      <template v-if="currentTab === 0">
        <view v-if="question.type === 2" class="answer">
          <view class="answer-content">
            <view class="answer-content__text">
              我的答案是<text class="score" :class="{ wrong: question.isWrong === 1 }">
                {{ question.myAnswer }}
              </text>，正确答案是{{ question.answer }}。
            </view>
            <view class="answer-content__icon" :class="{ wrong: question.isWrong === 1 }" />
          </view>
        </view>
        <view v-if="question.type === 1">
          <view class="subjective-answer">
            <view class="subjective-answer-title">
              <view class="subjective-answer-title-left">
                <view class="subjective-answer-title-left__icon" />
                <view class="subjective-answer-title-left__text">
                  我的答案
                </view>
              </view>
              <view class="subjective-answer-title-right" />
            </view>
            <view class="subjective-answer-image">
              <template v-if="question.myAnswerPics && question.myAnswerPics.length">
                <img v-for="(item, index) in question.myAnswerPics" :key="index" class="image" :src="item" alt="" @click="clickImg(question.myAnswerPics)">
              </template>
              <template v-else>
                <LoadImage src="" />
              </template>
            </view>
          </view>

          <view v-if="question.xbAnswerPics && question.xbAnswerPics.length" class="subjective-answer">
            <view class="subjective-answer-title">
              <view class="subjective-answer-title-left">
                <view class="subjective-answer-title-left__icon" />
                <view class="subjective-answer-title-left__text">
                  学霸答案
                </view>
              </view>
              <view class="subjective-answer-title-right" @click="nextAnswerChange">
                <image class="subjective-answer-title-right__icon" src="./static/question_other_answer.png" />
                <view class="subjective-answer-title-right__text">
                  其它解答
                </view>
              </view>
            </view>
            <view class="subjective-answer-image">
              <img v-for="(item, index) in question.xbAnswerPics[nextAnswer]" :key="index" class="image" :src="item" alt="" @click="clickImg(question.xbAnswerPics[nextAnswer])">
            </view>
          </view>
        </view>

        <view class="subjective-answer">
          <view class="subjective-answer-title">
            <view class="subjective-answer-title-left">
              <view class="subjective-answer-title-left__icon" />
              <view class="subjective-answer-title-left__text">
                班级作答统计
              </view>
            </view>
            <view class="subjective-answer-title-right" />
          </view>
          <view class="subjective-answer-image">
            <view class="class-answer-statistics">
              <view v-for="(item, index) in question.classAnswerDetails" :key="index" class="class-answer-statistics-item">
                <view class="class-answer-statistics-item__text">
                  <view class="left">
                    <view v-if="question.type === 1" class="left-answer">
                      {{ `(${item.rangeMin},${item.rangeMax}]` }}
                    </view>
                    <view v-if="question.type === 2" class="left-answer" :class="{ right: question.answer === item.ans }">
                      {{ `${item.ans}` }}
                    </view>
                    <view v-if="question.type === 2 && question.answer === item.ans" class="left-right-flag">
                      （正确答案）
                    </view>
                  </view>
                  <view class="right">
                    {{ item.number }}人
                  </view>
                </view>
                <view class="class-answer-statistics-item__progress">
                  <view class="inner" :style="{ width: `${(item.number / question.studentNumber) * 100}%` }" />
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="subjective-answer">
          <view class="subjective-answer-title">
            <view class="subjective-answer-title-left">
              <view class="subjective-answer-title-left__icon" />
              <view class="subjective-answer-title-left__text">
                本题得分对比
              </view>
            </view>
            <view class="subjective-answer-title-right" />
          </view>
          <view class="subjective-answer-image score-comparison">
            <view class="score-comparison">
              <qiun-data-charts type="column" :tooltip-show="false" :canvas2d="true" :opts="columnOpts" :chart-data="columnData" />
            </view>
          </view>
        </view>
      </template>
      <template v-if="currentTab === 1">
        <view class="subjective-answer">
          <view class="subjective-answer-title">
            <view class="subjective-answer-title-left">
              <view class="subjective-answer-title-left__icon" />
              <view class="subjective-answer-title-left__text">
                考点
              </view>
            </view>
            <view class="subjective-answer-title-right" />
          </view>
          <view class="subjective-answer-image knowledge-point">
            <view v-if="question.knowledges && question.knowledges.length" class="knowledge-point">
              <view class="knowledge-point-list">
                <view
                  v-for="(item, index) in question.knowledges"
                  :key="index"
                  class="knowledge-point-list__item"
                  :class="{ active: knowledgeId === item.id }"
                  @click="jumpCard(item.id)"
                >
                  {{ item.name }}
                </view>
              </view>
              <view class="knowledge-point-content">
                <view
                  v-for="item in knowledgeCardData.contents"
                  :key="item.name"
                  class="knowledge-point-content__container"
                >
                  <view class="title">
                    <view class="title-icon" />
                    <view class="title-text">
                      {{ item.name }}
                    </view>
                  </view>
                  <view class="content">
                    <HtmlRender :content="item.content" />
                  </view>
                </view>
              </view>
              <u-gap height="0.5" bg-color="#e6e6e6" />
              <view class="knowledge-point-video">
                <FullVideo :video-list="videoList" />
              </view>
            </view>
            <view v-else class="no-data">
              暂无数据
            </view>
          </view>
        </view>
      </template>
    </view>
    <view class="fixed">
      <view class="fixed-upper" :class="{ gray: index === 0 }" @click="upperClick">
        <view class="icon">
          <u-icon name="arrow-left" size="30rpx" color="#00C196" bold />
        </view>
        <view class="text">
          上一题
        </view>
      </view>
      <view class="fixed-index">
        {{ index + 1 }}/{{ questionList.length }}
      </view>
      <view class="fixed-next" :class="{ gray: index === questionList.length - 1 }" @click="nextClick">
        <view class="text">
          下一题
        </view>
        <view class="icon">
          <u-icon name="arrow-right" size="30rpx" color="#00C196" bold />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import htmlRender from '../components/htmlRender.vue'
import loadImage from '../components/loadImage.vue'
import fullVideo from '../components/fullVideo.vue'
import { DifficultyType } from '@/enums'
import { isHFSApp, isHFSStudent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: {
    LoadImage: loadImage,
    FullVideo: fullVideo,
    HtmlRender: htmlRender,
  },
  data() {
    return {
      options: {},
      index: 0,
      config: {},
      questionList: [],
      tabs: [{ name: '作答分析', value: 0 }, { name: '考点查看', value: 1 }],
      currentTab: 0,
      nextAnswer: 0,
      columnOpts: {
        height: 174,
        color: ['#E0FFF8'],
        legend: {
          show: false,
        },
        xAxis: {
          fontColor: '#939393',
          fontSize: '11',
          axisLineColor: '#ededed',
        },
        yAxis: {
          gridType: 'dash',
          gridColor: '#ededed',
          dashLength: 3,
          data: [
            {
              axisLine: false,
              min: 0,
              max: 100,
              unit: '%',
              fontColor: '#939393',
              fontSize: '11',
            },
          ],
        },
        extra: {
          column: {
            type: 'group',
            width: 22,
            barBorderRadius: [4, 4, 0, 0],
          },
        },
      },
      levelTextMap: {
        1: '暂不推荐',
        3: '拔高·推荐',
        5: '必练·推荐',
      },
      tabsStyle: {
        lineWidth: '52rpx',
        lineHeight: '6rpx',
        lineColor: '#00C196',
        inactiveStyle: {
          color: '#939393',
          fontSize: '26rpx',
        },
        activeStyle: {
          color: '#333333',
          fontSize: '26rpx',
        },
        itemStyle: {
          height: '76rpx',
          padding: '0 20rpx',
        },
      },
      knowledgeId: '',
      knowledgeCardData: {},
    }
  },
  computed: {
    question() {
      const question = this.questionList[this.index] || {}
      if (question.id.includes('openVIP')) {
        return question
      }
      question.studentNumber = question.classAnswerDetails.reduce((a, b) => a + b.number, 0)
      question.classAnswerDetails.sort((a, b) => {
        if (question.type === 1) {
          return a.rangeMin - b.rangeMin
        }
        else if (question.type === 2) {
          if (a.ans > b.ans) {
            return 1
          }
          if (a.ans < b.ans) {
            return -1
          }
          return 0
        }
        return 0
      })
      return this.questionList[this.index] || {}
    },
    videoList() {
      const list = []
      const knowledges = this.question.knowledges || []
      knowledges.forEach((v) => {
        list.push(...(v.videos || []))
      })
      return list
    },
    columnData() {
      const score = this.question.score >= 0 ? this.question.score : 0
      return {
        categories: ['我的得分率', '班级得分率', '年级得分率'],
        series: [
          {
            name: '得分率',
            data: [{ value: Number.parseFloat(((score / this.question.manfen) * 100).toFixed(1)), color: '#00C196' }, this.question.classScoreRate, this.question.gradeScoreRate],
            format: 'seriesUnit',
            unit: '%',
            textColor: '#00C196',
            textSize: 12,
          },
        ],
      }
    },
    barData() {
      const barConfig = {
        categories: [],
        series: [
          {
            name: '作答统计',
            data: [],
            format: 'seriesUnit',
            unit: '人',
          },
        ],
      }
      const classAnswerDetails = this.question.classAnswerDetails || []
      classAnswerDetails.forEach((v) => {
        if (this.question.type === 1) {
          barConfig.categories.unshift(`(${v.rangeMin},${v.rangeMax}]`)
        }
        if (this.question.type === 2) {
          barConfig.categories.unshift(v.ans)
        }
        barConfig.series[0].data.unshift(v.number)
      })
      return barConfig
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  onLoad(options) {
    this.options = options
    uni.setNavigationBarTitle({
      title: `${options.subject}错题订正`,
    })
    const shieldConfig = uni.getStorageSync('shieldConfig')
    const examConfigs = shieldConfig.examConfigs.find(v => +v.examId === +options.examId) || {}
    this.config = Object.assign({}, shieldConfig, examConfigs)
    const data = uni.getStorageSync('topicDetailSend')
    if (data) {
      this.index = data.index
      this.questionList = data.questionList
    }
    this.knowledgeId = this.question.knowledges && this.question.knowledges.length ? this.question.knowledges[0].id : ''
    this.getCardData(this.knowledgeId)
  },
  methods: {
    customerService() {
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/pages/wechat/wechatService' })
      }
      // #endif
      window.open(feConfig.customerServiceLink)
    },
    getDifficultyText(difficulty) {
      const found = DifficultyType.find(item => item.value === difficulty)
      return found ? found.text : '未知难度'
    },
    tabsClick(item) {
      this.currentTab = item.value
    },
    nextAnswerChange() {
      this.nextAnswer += 1
      if (this.nextAnswer >= this.question.xbAnswerPics.length) {
        this.nextAnswer = 0
      }
    },
    clickImg(srcs) {
      // #ifdef H5
      if (isHFSApp()) {
        const params = {
          index: 0,
          pictures: [srcs],
          isNeedSplicing: true,
        }
        nativeBridge.callHandler('openLargeImage', JSON.stringify(params))
      }
      // #endif
    },
    async getCardData(id) {
      if (!id) {
        return
      }
      const res = await uni.$http.get(`/v2/knowledge-base/knowledges/${id}`)
      this.knowledgeCardData = res.data
    },
    async jumpCard(id) {
      this.knowledgeId = id
      await this.getCardData(id)
    },
    upperClick() {
      if (this.index === 0) {
        return uni.showToast({
          title: '已经是第一题了',
          icon: 'none',
        })
      }
      this.index -= 1
      this.nextAnswer = 0
      this.currentTab = 0
    },
    nextClick() {
      if (JSON.parse(this.options.showVip || false)) {
        if (isHFSApp()) {
          if (isHFSStudent()) {
            return
          }
          return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 8, data: { } }))
        }

        if (isMiniProgram()) {
          return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
        }
      }
      if (this.index === this.questionList.length - 1) {
        return uni.showToast({
          title: '已经是最后一题了',
          icon: 'none',
        })
      }
      const question = this.questionList[this.index + 1]
      if (question.id.includes('openVIP')) {
        return
      }
      this.index += 1
      this.nextAnswer = 0
      this.currentTab = 0
      this.knowledgeId = this.question.knowledges[0].id || ''
      this.getCardData(this.knowledgeId)
      if (!this.question.id.includes('openVIP')) {
        const improveReadedList = uni.getStorageSync('improveReadedList') || []
        if (improveReadedList.findIndex(v => v === this.question.id) === -1) {
          improveReadedList.push(this.question.id)
          uni.setStorageSync('improveReadedList', improveReadedList)
        }
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.topic-detail {
  min-height: 100vh;
  background: #f6f6f6;
  padding-bottom: 150rpx;

  .topic-item {
    background: #fff;
    border-bottom: 1rpx solid #e6e6e6;
    overflow: hidden;

    &__title {
      margin: 20rpx 22rpx 0 22rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 42rpx;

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
          margin-right: 24rpx;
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

    &__img {
      margin: 16rpx 30rpx 28rpx 30rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .image {
        display: block;
        max-width: 100%;
      }
      .tips {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 288rpx;
        height: 190rpx;
        font-size: 26rpx;
        color: #939393;

        &-emphasize {
          color: #00C196;
          font-weight: 500;
        }
      }
    }
  }

  &__tab {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 96rpx;
    background: #ffffff;
    ::v-deep .u-tabs__wrapper__nav__item {
      width: 260rpx !important;
    }
  }

  &__answer {
    color: #282423;
    font-size: 28rpx;
    padding: 24rpx 28rpx 16rpx 28rpx;
    background: #f6f6f6;

    .answer {
      margin-bottom: 24rpx;
      height: 76rpx;
      background: #ffffff;
      border-radius: 24rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      &-content {
        margin: 8rpx 20rpx 8rpx 28rpx;
        width: 100%;
        height: 60rpx;
        display: flex;
        align-items: center;
        justify-content: space-between;

        &__text {
          font-size: 30rpx;
          color: #333333;

          .score {
            color: #1BD920;
            &.wrong {
              color: #FF0000;
            }
          }
        }

        &__icon {
          width: 58rpx;
          height: 60rpx;
          background-image: url('./static/topicDetail_icon_my_answer_right.png');
          background-size: 58rpx 60rpx;

          &.wrong {
            background-image: url('./static/topicDetail_icon_my_answer_wrong.png');
          }
        }
      }
    }

    .subjective-answer {
      overflow: hidden;
      margin-bottom: 24rpx;
      background: #ffffff;
      border-radius: 24rpx;

      &-title {
        margin: 20rpx 28rpx 24rpx 28rpx;
        height: 42rpx;
        display: flex;
        align-items: center;
        justify-content: space-between;

        &-left {
          display: flex;
          justify-content: center;
          align-items: center;

          &__icon {
            width: 8rpx;
            height: 30rpx;
            background: #00C196;
            border-radius: 4rpx;
          }

          &__text {
            height: 42rpx;
            margin-left: 12rpx;
            font-size: 30rpx;
            color: #333333;
          }
        }

        &-right {
          display: flex;
          align-items: center;
          justify-content: center;

          &__icon {
            width: 28rpx;
            height: 28rpx;
          }

          &__text {
            margin-left: 8rpx;
            height: 36rpx;
            font-size: 26rpx;
            color: #00C196;

            display: flex;
            align-items: center;
            justify-content: center;
          }
        }
      }

      &-image {
        margin: 0 28rpx 28rpx 28rpx;
        background: #f6f6f6;
        border-radius: 20rpx;

        .image {
          display: block;
          max-width: 100%;
        }

        &.score-comparison {
          margin: 0 0 20rpx 0;
        }

        &.knowledge-point {
          margin: 0;
        }
      }
    }

    .class-answer-statistics {
      background: #fff;

      &-item {
      margin-bottom: 24rpx;

        &__text {
          display: flex;
          align-items: center;
          justify-content: space-between;

          .left {
            display: flex;
            justify-content: center;
            align-items: center;

            &-answer {
              height: 36rpx;
              font-size: 26rpx;
              color: #939393;
              display: flex;
              align-items: center;
              justify-content: center;

              &.right {
                color: #333333;
                font-weight: 500;
              }
            }

            &-right-flag {
              margin-left: 10rpx;
              height: 32rpx;
              font-size: 22rpx;
              color: #4BC64E;

              display: flex;
              align-items: center;
              justify-content: center;
            }
          }
          .right {
            height: 36rpx;
            font-size: 26rpx;
            color: #939393;
          }
        }

        &__progress {
          margin-top: 4rpx;
          width: 100%;
          height: 22rpx;
          background: #D8FFF8;
          border-radius: 8rpx;
          .inner {
            height: 22rpx;
            background: #00C196;
            border-radius: 8rpx;
          }
        }
      }
    }

    .score-comparison {
      background: #fff;
      height: 348rpx;
    }

    .knowledge-point {
      background: #fff;

      &-list {
        margin: 0 28rpx 4rpx 28rpx;
        border-bottom: 1rpx solid #e6e6e6;

        overflow: hidden;
        display: flex;
        flex-wrap: wrap;

        &__item {
          display: flex;
          align-items: center;
          justify-content: center;

          margin: 0 20rpx 20rpx 0;
          padding: 8rpx 22rpx;
          height: 52rpx;
          background: #f6f6f6;
          border: 2rpx solid #ffffff;
          border-radius: 28rpx;
          font-size: 26rpx;
          color: #333333;

          &.active {
            background: #E9FFFA;
            border: 2rpx solid #00C196;
            color: #00C196;
          }
        }
      }

      &-content {
        overflow: hidden;
        margin: 24rpx 28rpx 0 28rpx;

        &__container {
          .title {
            display: flex;
            align-items: center;

            &-icon {
              width: 8rpx;
              height: 8rpx;
              background: #333333;
              border-radius: 50%;
            }

            &-text {
              margin-left: 8rpx;
              height: 36rpx;
              font-size: 26rpx;
              color: #333333;
            }
          }

          .content {
            margin-top: 6rpx;
            margin-bottom: 24rpx;
            color: #939393 !important;
            font-size: 22rpx !important;
          }
        }
      }

      &-video {
        margin: 26rpx 14rpx;
      }
    }

    .no-data {
      height: 70rpx;

      display: flex;
      justify-content: center;
    }
  }

  .fixed {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: fixed;
    bottom: 0;
    left: 0;
    padding: 30rpx;
    background: #ffffff;
    border-top: 1rpx solid #E6E6E6;
    border-bottom: 1rpx solid #E6E6E6;
    padding-bottom: 30rpx;
    padding-bottom: calc(env(safe-area-inset-bottom) + 30rpx);

    &-upper, &-next {

      display: flex;
      align-items: center;
      justify-content: center;

      &.gray {
        filter: grayscale(100%);
      }

      .icon {
        width: 16rpx;
        height: 26rpx;
        margin-right: 10rpx;
      }

      .text {
        font-size: 28rpx;
        color: #939393;
      }
    }

    &-next {
      .icon {
        margin-left: 10rpx;
        margin-right: 0;
      }
    }

    &-index {
      font-size: 24rpx;
      color: #939393;
    }
  }
}
</style>
