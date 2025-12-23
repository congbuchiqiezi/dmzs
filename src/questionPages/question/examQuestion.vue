<template>
  <view class="exam">
    <view class="sticky">
      <view class="tabs">
        <Tabs :list="allSubjects" :current="current" @change="subjectClick" />
      </view>
      <zb-dropdown-menu>
        <zb-dropdown-item v-for="item in dropdownMenu" :ref="`dropdownItem-${item.key}`" :key="item.key" v-model="searchParams[item.key]" :name="item.key" :options="item.options" @change="dropdownMenuChange($event, item)">
          <view v-if="item.key === 'timer'" class="zb-cell zb-cell--clickable zb-dropdown-item__option time" :class="{ active: item.key === 'timer' && searchParams[item.key] === -1 }" @click.stop="customTimeClick(true)">
            <template v-if="searchParams.startTime && searchParams.endTime">
              <view class="time-text">
                {{ searchParams.startTime || '开始日期' }}
              </view>
              <view class="time-split">
                -
              </view>
              <view class="time-text">
                {{ searchParams.endTime || '结束日期' }}
              </view>
            </template>
            <view v-else class="time-text">
              自定义
            </view>
          </view>
        </zb-dropdown-item>
      </zb-dropdown-menu>
    </view>
    <view v-if="exams.length" class="list">
      <view v-for="(item, index) in exams" :key="index" class="list-item" @click="handleClick(item)">
        <view class="list-item__top">
          <view class="left">
            <view class="title">
              {{ item.name }}
            </view>
            <view class="count">
              {{ `${item.questions.length || 0} 道错题` }}
            </view>
          </view>
          <image class="icon" src="../static/right.png" mode="widthFix" />
        </view>
        <view class="list-item__bottom">
          {{ `考试时间：${$u.timeFormat(item.event_time, 'yyyy-mm-dd')}` }}
        </view>
      </view>
    </view>
    <Empty v-else margin-top="260rpx" />
    <DateRange v-model:show-mutible-date="showMutibleDate" mode="date" :start-date="startDate" :end-date="endDate" @on-selected="dateSelected" />
  </view>
</template>

<script>
import { ExamType, TimeRange } from '../constants/enum'
import Tabs from '../../components/tabs.vue'
import empty from '../../components/empty.vue'
import dateRange from '../../components/datepickerRange.vue'

export default {
  components: { Tabs, Empty: empty, DateRange: dateRange },
  data() {
    return {
      allSubjects: getApp().globalData.allSubjects, // 科目图片数组
      current: 0, // 当前选中科目下标
      searchParams: {
        grade: '',
        type: '',
        timer: '',
      },
      dropdownMenu: [
        {
          key: 'grade',
          options: [{ text: '全部年级', value: '' }],
        },
        {
          key: 'type',
          options: ExamType,
        },
        {
          key: 'timer',
          options: TimeRange,
        },
      ],
      exams: [], // 考试数据
      grades: [], // 年级数据
      subject: '', // 当前选中科目
      startDate: null, // 默认显示的开始日期，可空
      endDate: null, // 默认显示的结束日期，可空
      showMutibleDate: false,
    }
  },
  onLoad(options) {
    const { subject } = options
    this.subject = subject
    subject && (this.current = this.allSubjects.findIndex(item => item.subject === subject))
    subject && this.getExam(subject)
  },
  methods: {
    handleClick(item) {
      uni.navigateTo({
        url: `/questionPages/question/recycleList?type=exam&subject=${this.subject}&title=错题列表`,
        success: (res) => {
          res.eventChannel.emit('examDetail', { exams: item })
        },
      })
    },
    async getExam() {
      const { timer, ...searchParams } = this.searchParams
      const params = { ...searchParams, subject: this.subject }
      if (timer && timer !== -1) {
        const endTime = new Date().getTime()
        const startTime = new Date().getTime() - timer * 24 * 60 * 60 * 1000
        params.endTime = uni.$u.timeFormat(endTime, 'yyyy-mm-dd')
        params.startTime = uni.$u.timeFormat(startTime, 'yyyy-mm-dd')
      }
      if (!timer) {
        delete params.startTime
        delete params.endTime
      }
      uni.$http.get('/v3/cuoti/exam', params).then((res) => {
        let { exams = [], grades = [] } = res.data
        this.exams = exams
        grades = grades.map((item) => {
          return { text: item, value: item }
        })
        grades.unshift({ text: '全部年级', value: '' })
        const gradeItem = this.dropdownMenu.find(item => item.key === 'grade')
        gradeItem && (gradeItem.options = grades)
      })
    },
    subjectClick({ subject }) {
      this.subject = subject
      this.resetData()
      this.getExam()
    },
    dropdownMenuChange(optionsItem, item) {
      // 自定义时间
      if (item.key === 'timer' && this.searchParams[item.key] === -1) {
        this.customTimeClick(true)
        return
      }
      this.getExam()
    },

    // 自定义弹出框确定
    dateSelected(time) {
      if (time) {
        const { start, end } = time
        this.searchParams.startTime = start
        this.searchParams.endTime = end
        this.getExam()
      }
      this.customTimeClick(false)
    },
    // 自定义时间点击
    customTimeClick(showMutibleDate) {
      const timerRefs = this.$refs['dropdownItem-timer'][0]
      if (showMutibleDate) {
        timerRefs.open()
        timerRefs.customOptions()
        const { startTime, endTime } = this.searchParams
        this.startDate = startTime || uni.$u.timeFormat(new Date().getTime() - 90 * 24 * 60 * 60 * 1000, 'yyyy-mm-dd')
        this.endDate = endTime || uni.$u.timeFormat(new Date(), 'yyyy-mm-dd')
      }
      else {
        timerRefs.close()
      }
      this.showMutibleDate = showMutibleDate
    },
    resetData() {
      this.searchParams = {
        grade: '',
        type: '',
        timer: '',
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.exam {
  background: #f6f6f6;
  min-height: 100vh;
  .tabs {
    background-color: #fff;
    padding-left: 30rpx;
    border-bottom: 1rpx solid #e6e6e6;
  }
  .sticky {
    position: sticky;
    top: 0;
    left: 0;
    z-index: 10;
    ::v-deep .zb-dropdown-menu {
      .zb-dropdown-menu__bar {
        height: 80rpx;
        box-shadow: none;
        .zb-dropdown-menu__title {
          font-size: 30rpx;
          color: #282423;
          &--active {
            color: #ffba1d !important;
          }
          &::after {
            right: -5rpx;
            border-width: 6rpx;
          }
        }
      }
      .zb-dropdown-item__content {
        padding: 20rpx 0;
      }
      .zb-cell {
        font-size: 26rpx;
        color: #282423;
        width: 216rpx;
        display: inline-flex;
        text-align: center;
        padding: 0;
        margin: 10rpx 20rpx;
        line-height: 1.5;
        &:nth-child(3n - 1) {
          margin: 0 10rpx;
        }
        &::after {
          display: none;
        }
        &__title {
          padding: 10rpx;
          border: 1rpx solid #eeeeee;
          border-radius: 40rpx;
        }
      }
      .active-cell__title {
        color: #ffffff !important;
        background: #ffba1d !important;
        border-color: #ffba1d !important;
      }
      .zb-cell__value {
        display: none;
      }
    }
    .zb-dropdown-menu {
      .time {
        display: inline-flex;
        justify-content: center;
        min-width: 216rpx;
        padding: 10rpx 20rpx;
        border: 1rpx solid #eeeeee;
        border-radius: 40rpx;
        width: auto;
        &-text {
          text-align: center;
          font-size: 26rpx;
          color: #282423;
          white-space: nowrap;
        }
        &-split {
          margin: 0 10rpx;
        }
      }
      .active {
        color: #ffffff;
        background: #ffba1d;
        border-color: #ffba1d;
        .time-text {
          text-align: center;
          font-size: 26rpx;
          color: #ffffff;
          white-space: nowrap;
        }
      }
    }
  }
  .list {
    padding: 24rpx 30rpx 100rpx 30rpx;
    &-item {
      background: #ffffff;
      border-radius: 20rpx;
      padding: 28rpx 30rpx 26rpx 30rpx;
      margin-bottom: 17rpx;
      &__top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10rpx;
        .left {
          display: flex;
          align-items: center;
          .title {
            font-size: 28rpx;
            color: #282423;
            font-weight: 500;
            margin-right: 24rpx;
            max-width: 350rpx;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .count {
            font-size: 28rpx;
            color: #282423;
          }
        }
        .icon {
          width: 19rpx;
        }
      }
      &__bottom {
        font-size: 24rpx;
        color: #939393;
      }
    }
  }
}
</style>
