<template>
  <view class="report">
    <u-line color="#e6e6e6" />
    <view class="header">
      <view class="header-title">
        {{ title }}
      </view>
      <view class="header-time">
        创建时间: {{ $u.timeFormat(Number(options.time), 'yyyy.mm.dd') }}
      </view>
    </view>
    <u-line class="line" color="#e6e6e6" />
    <u-gap height="20rpx" bg-color="#f2f2f2" />
    <u-line class="line" color="#e6e6e6" />
    <view class="correct">
      <view class="result">
        <view class="result-name">
          <view class="result-name__line" />
          <view class="result-name__text">
            批改结果
          </view>
        </view>
        <view class="result-num">
          <view class="result-num__text">
            共{{ total }}题
          </view>
          <view class="result-num__list">
            <view class="item">
              <image class="icon errorIcon" src="../static/practice/item_error_icon.png" mode="widthFix" />
              <view class="text">
                {{ errorCount }}道
              </view>
            </view>
            <view class="item">
              <image class="icon" src="../static/practice/item_right_icon.png" mode="widthFix" />
              <view class="text">
                {{ rightCount }}道
              </view>
            </view>
            <view class="item">
              <image class="icon" src="../static/practice/item_half_right_icon.png" mode="widthFix" />
              <view class="text">
                {{ halfCount }}道
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-if="objective.length" class="question objective">
        <u-line class="line" color="#e6e6e6" />
        <view class="question-title">
          客观题: 自动批改
        </view>
        <view class="question-list">
          <view v-for="item in objective" :key="item.index" class="question-list__item" @click="questionClick(item)">
            <view class="index">
              {{ item.qIndex }}
            </view>
            <image class="icon" :src="iconMap[item.score]" />
          </view>
        </view>
      </view>
      <view v-if="subjective.length" class="question subjective">
        <u-line class="line" color="#e6e6e6" />
        <view class="question-title">
          解答题&主观题等
        </view>
        <view class="question-list">
          <view v-for="item in subjective" :key="item.index" class="question-list__item" @click="questionClick(item)">
            <view class="index">
              {{ item.qIndex }}
            </view>
            <image class="icon" :src="iconMap[item.score]" />
          </view>
        </view>
      </view>
    </view>
    <u-line class="line" color="#e6e6e6" />
    <u-gap height="20rpx" bg-color="#f2f2f2" />
    <u-line class="line" color="#e6e6e6" />
    <view class="knowledge">
      <view class="knowledge-name">
        <view class="knowledge-name__line" />
        <view class="knowledge-name__text">
          本次作业知识点及比例
        </view>
      </view>
      <u-line class="line" color="#e6e6e6" />
      <view class="knowledge-content">
        <view v-for="(item, index) in ['知识点', '掌握情况']" :key="index" class="knowledge-content__title">
          {{ item }}
        </view>
      </view>
      <view class="knowledge-list">
        <view v-for="(item, index) in knowledgeList" :key="index" class="knowledge-list__item">
          <view class="name flex-row-center">
            <view class="name-icon" :style="`background-color: ${defaultOpts.color[index % 7]}`" />{{ item.name }}
          </view>
          <view class="master flex-row-center">
            <u-rate :count="5" :value="item.master" :allow-half="true" size="18rpx" active-color="#f7be38" inactive-color="#ddd" inactive-icon="star-fill" :gutter="2" :readonly="true" />
          </view>
        </view>
      </view>
      <view class="knowledge-charts">
        <qiun-data-charts type="ring" :canvas2d="true" :opts="defaultOpts" :chart-data="knowledgeChartData" @get-index="showToolTip" />
      </view>
      <u-line class="line" color="#e6e6e6" />
      <view class="knowledge-result">
        <view class="knowledge-result__title">
          练习结果
        </view>
        <view class="knowledge-result__guide">
          {{ guideTemplate }}
        </view>
      </view>
    </view>
    <u-line class="line" color="#e6e6e6" />
    <u-gap height="20rpx" bg-color="#f2f2f2" />
    <u-line class="line" color="#e6e6e6" />
    <view class="diffcult">
      <view class="diffcult-name">
        <view class="diffcult-name__line" />
        <view class="diffcult-name__text">
          题目难度比例
        </view>
      </view>
      <u-line class="line" color="#e6e6e6" />
      <view class="diffcult-charts">
        <qiun-data-charts type="ring" :canvas2d="true" :opts="{ ...defaultOpts, ...diffcultOpts }" :chart-data="diffcultChartData" @get-index="showToolTip" />
      </view>
      <u-line class="line" color="#e6e6e6" />
      <view v-if="chartData.series" class="diffcult-result">
        <view class="diffcult-result__title">
          练习结果
        </view>
        <view class="diffcult-result__column">
          <qiun-data-charts :canvas2d="true" type="column" :opts="opts" :chart-data="chartData" @get-index="showColumnToolTip" />
        </view>
      </view>
    </view>
    <view class="btns">
      <view class="btns-line" />
      <view v-for="item in btnList" :key="item.type" class="btns-item" @click="jump(item)">
        {{ item.name }}
      </view>
    </view>
  </view>
</template>

<script>
import { reportTemplate } from './template.js'
import uCharts from '@/uni_modules/qiun-data-charts/js_sdk/u-charts/config-ucharts.js'
import { DifficultyType } from '@/enums'
import { MultipleChoice, SingleChoice } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      options: {},
      questions: [],
      iconMap: {
        0: require('../static/practice/nav_icon_worry.png'),
        0.5: require('../static/practice/nav_icon_maybe.png'),
        1: require('../static/practice/nav_icon_correct.png'),
      },
      objective: [],
      subjective: [],
      btnList: [
        { name: '错题解析', type: 'wrong' },
        { name: '全部解析', type: 'all' },
      ],
      knowledgeList: [],
      knowledgeChartData: {},
      diffcultChartData: {},
      chartData: {},
      guideTemplate: '',
      defaultOpts: {
        fontSize: 10,
        fontColor: '#333',
        padding: [0, 5, 0, 0],
        color: ['#1DAEF8', '#FFBF00', '#F4664B', '#9171DD', '#50C059', '#3D6EB8', '#F66AB9', '#5ac4c4'],
        legend: {
          show: false,
        },
        title: { name: '' },
        subtitle: { name: '' },
        extra: {
          ring: {
            ringWidth: 20,
            activeRadius: 4,
            borderWidth: 1,
            offsetAngle: -90,
          },
          tooltip: {
            legendShow: false,
          },
        },
      },
      diffcultOpts: {
        padding: [10, 5, 10, 5],
        color: ['#50C059', '#2BD1C6', '#1DAEF8', '#FFBF00', '#F4664B'],
        legend: {
          show: true,
          position: 'top',
          float: 'center',
          padding: 0,
          margin: 0,
        },
      },
      opts: {
        updated: true,
        fontSize: 11,
        fontColor: '#333333',
        color: ['#FFBF00', '#9171DD'],
        padding: [-10, 0, 0, 5],
        dataLabel: false,
        xAxis: {
          fontSize: 11,
          fontColor: '#333333',
        },
        yAxis: {
          gridType: 'dash',
          gridColor: '#EDEDED',
          data: [
            {
              axisLine: false,
              unit: '',
              min: 0,
              format: 'yAxisFixed',
            },
          ],
        },
        legend: {
          position: 'top',
          float: 'center',
          margin: 25,
        },
        extra: {
          column: {
            width: 14,
            seriesGap: 1,
            barBorderCircle: false,
            barBorderRadius: [4, 4, 0, 0],
          },
          tooltip: {
            legendShow: false,
          },
        },
      },
    }
  },
  computed: {
    title() {
      const type = ['老师作业', '智能练习']
      const { subject = '', from = '' } = this.options
      return subject + (type[from] || '')
    },
    total() {
      return this.questions.length
    },
    rightCount() {
      return this.questions.filter(item => item.score === 1).length
    },
    halfCount() {
      return this.questions.filter(item => item.score === 0.5).length
    },
    errorCount() {
      return this.questions.filter(item => item.score === 0).length
    },
  },
  async onLoad(options) {
    this.options = options
    this.getList()
  },
  methods: {
    questionClick(item, type = 'all') {
      const { practiceId, from = 1 } = this.options
      uni.navigateTo({ url: `/smartPractice/practice/smartAnalyse?practiceId=${practiceId}&from=${from}&type=${type}&index=${item.index || 0}` })
    },
    jump(item) {
      const index = item.type === 'wrong' ? this.questions.findIndex(item => item.score !== 1) : 0
      this.questionClick({ index }, item.type)
    },
    async getList() {
      const res = await uni.$http.get(`/v2/practices/specifics/${this.options.practiceId}/analyses?withObjs=1&deviceType=1`)
      const questions = res.data.map((item, index) => ({ ...item, index, qIndex: index + 1 })) || []
      this.questions = questions
      this.objective = questions.filter(item => this.getQuestiontype(item) === '客观题')
      this.subjective = questions.filter(item => this.getQuestiontype(item) === '主观题')
      this.setKnowledgeData()
      this.setDiffcultData()
    },
    setKnowledgeData() {
      const uniqueKnowledgeList = [...new Set(this.questions.map(item => item.knowledgeName))]
      this.knowledgeList = uniqueKnowledgeList.map((knowledgeName) => {
        const arr = this.questions.filter(question => question.knowledgeName === knowledgeName)
        const { levelAfter = 0 } = arr[0] || {}
        return { name: knowledgeName, value: arr.length, master: levelAfter / 2 }
      })
      this.knowledgeChartData = {
        series: [
          {
            data: uni.$u.deepClone(this.knowledgeList),
          },
        ],
      }
      const improveList = this.questions.filter(item => item.levelAfter > item.levelBefore)
      const knowledges = [...new Set(improveList.map(item => item.knowledgeName))]
      this.guideTemplate = reportTemplate({ from: this.options.from, knowledges })
    },
    setDiffcultData() {
      // 难度比例
      const diffcultArr = this.questions.map(item => item.difficulty)
      const uniqDiffcultArr = [...new Set(diffcultArr)].sort()
      const diffcultCount = uniqDiffcultArr.map((item) => {
        const count = this.questions.filter(question => question.difficulty === item).length
        return { name: DifficultyType[item].text, value: count }
      })
      const colorMap = { 容易: '#50C059', 较易: '#2BD1C6', 中等: '#1DAEF8', 较难: '#FFBF00', 困难: '#F4664B' }
      this.diffcultOpts.color = diffcultCount.map(item => colorMap[item.name])
      this.diffcultChartData = {
        series: [
          {
            data: diffcultCount,
          },
        ],
      }

      // 练习结果
      const maxValue = Math.max(...diffcultCount.map(item => item.value))
      this.opts.yAxis.splitNumber = maxValue < 5 ? maxValue : 5
      this.opts.yAxis.data = [{ max: maxValue, min: 0, axisLine: false, unit: '', format: 'yAxisFixed' }]
      const counts = { right: Array(5).fill(0), all: Array(5).fill(0) }
      this.questions.forEach((item) => {
        const difficultyIndex = item.difficulty - 1
        if (item.score === 1)
          counts.right[difficultyIndex]++
        counts.all[difficultyIndex]++
      })
      this.chartData = {
        categories: ['困难', '较难', '中等', '较易', '容易'],
        series: [
          { name: '全对的题', data: counts.right.reverse() },
          { name: '所有题', data: counts.all.reverse() },
        ],
      }
    },
    getQuestiontype(question) {
      const { questionAnswerObj, type } = question || {}
      const { blocks = [] } = questionAnswerObj || {}
      const { types = [] } = blocks || {}
      const currentType = types.length ? types[0] : type
      return (SingleChoice.includes(currentType) || MultipleChoice.includes(currentType)) ? '客观题' : '主观题'
    },
    showToolTip(e) {
      const index = e.currentIndex
      const textList = []
      if (index > -1) {
        const { series = '' } = e.opts || {}
        textList.push(...[{ text: `${series[index].name}`, color: this.defaultOpts.color[index] }])
      }
      uCharts.instance[e.id].showToolTip(
        { changedTouches: [e.event] },
        { index, textList },
      )
    },
    showColumnToolTip(e) {
      const { index } = e.currentIndex
      let textList = []
      if (index > -1) {
        const { series = '' } = e.opts || {}
        textList = series.map((item, i) => {
          return { text: `${item.name}：${item.data[i]}` }
        })
      }
      uCharts.instance[e.id].showToolTip(
        { changedTouches: [e.event] },
        { index, textList },
      )
    },
  },
}
</script>

<style lang="scss" scoped>
.report {
  min-height: calc(100vh - 90rpx);
  padding-bottom: 120rpx;
  background-color: #f2f2f2;
  .header {
    background-color: #fff;
    padding: 30rpx;
    &-title {
      font-size: 28rpx;
      color: #333333;
      margin-bottom: 10rpx;
    }
    &-time {
      font-size: 24rpx;
      color: #939393;
    }
  }
  .correct {
    background-color: #fff;
    padding: 0 30rpx;
    .result {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24rpx 0;
      &-name {
        display: flex;
        align-items: center;
        &__line {
          width: 8rpx;
          height: 30rpx;
          background: #ffba1d;
          border-radius: 2px;
          margin-right: 6px;
        }
        &__text {
          font-size: 28rpx;
          color: #333333;
        }
      }
      &-num {
        display: flex;
        align-items: center;
        &__text {
          font-size: 24rpx;
          color: #939393;
          margin-right: 18rpx;
        }
        &__list {
          display: flex;
          align-items: center;
          .item {
            display: flex;
            align-items: center;
            margin-right: 8rpx;
            &:last-child {
              margin-right: 0;
            }
            .icon {
              width: 20rpx;
              height: 14rpx;
              margin-right: 4rpx;
            }
            .text {
              font-size: 24rpx;
              color: #939393;
            }
            .errorIcon {
              width: 16rpx;
              height: 16rpx;
            }
          }
        }
      }
    }
    .question {
      background-color: #fff;
      &-title {
        padding-top: 30rpx;
        font-size: 30rpx;
        color: #333333;
        margin-bottom: 30rpx;
      }
      &-list {
        display: flex;
        flex-wrap: wrap;
        &__item {
          position: relative;
          width: 70rpx;
          height: 70rpx;
          border: 1rpx solid #998A87;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 84rpx 30rpx 0;
          &:nth-of-type(5n) {
            margin-right: 0;
          }
          .index {
            font-size: 26rpx;
            color: #282423;
          }
          .icon {
            position: absolute;
            top: -10rpx;
            right: -10rpx;
            width: 36rpx;
            height: 36rpx;
          }
        }
      }
    }
  }
  .knowledge {
    background-color: #fff;
    padding: 0 30rpx;
    &-name {
      display: flex;
      align-items: center;
      padding: 24rpx 0;
      &__line {
        width: 8rpx;
        height: 30rpx;
        background: #ffba1d;
        border-radius: 2px;
        margin-right: 6px;
      }
      &__text {
        font-size: 28rpx;
        color: #333333;
      }
    }
    &-content {
      display: flex;
      justify-content: space-between;
      &__title {
        padding: 20rpx 0;
        font-size: 24rpx;
        color: #282423;
      }
    }
    &-list {
      &__item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 4rpx;
        &:last-child {
          margin-bottom: 0;
        }
        .name {
          font-size: 20rpx;
          color: #282423;
          &-icon {
            width: 14rpx;
            height: 14rpx;
            margin-right: 8rpx;
          }
        }
        .master {
          .icon {
            width: 18rpx;
            height: 18rpx;
          }
        }
      }
    }
    &-charts {
      height: 300rpx;
    }
    &-result {
      padding: 30rpx 0;
      &__title {
        font-size: 24rpx;
        color: #333333;
      }
      &__guide {
        font-size: 22rpx;
        color: #939393;
      }
    }
  }
  .diffcult {
    background-color: #fff;
    padding: 0 30rpx;
    &-name {
      display: flex;
      align-items: center;
      padding: 24rpx 0;
      &__line {
        width: 8rpx;
        height: 30rpx;
        background: #ffba1d;
        border-radius: 2px;
        margin-right: 6px;
      }
      &__text {
        font-size: 28rpx;
        color: #333333;
      }
    }
    &-charts {
      height: 390rpx;
    }
    &-result {
      padding: 30rpx 0;
      &__title {
        font-size: 24rpx;
        color: #333333;
      }
      &__column {
        height: 450rpx;
      }
    }
  }
  .btns {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-around;
    background-color: #f4664b;
    height: 90rpx;
    &-item {
      font-size: 26rpx;
      color: #fff;
    }
    &-line {
      position: absolute;
      left: 50%;
      top: 0;
      transform: translateX(-50%);
      height: 100%;
      width: 1rpx;
      background-color: #A44132;
      opacity: 0.7;
    }
  }
}
</style>
