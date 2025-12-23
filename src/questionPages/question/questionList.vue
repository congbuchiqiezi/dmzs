<template>
  <view class="subject">
    <view class="box">
      <!-- <view class="message">
        <view class="message-common">
          <image class="message-common__icon" src="../static/notification.png"></image>
          <view class="message-common__title">本周共有{{ `${weekTodo}道错题待复习` }}</view>
        </view>
        <view class="message-common">
          <view class="message-common__sub">去消除</view>
          <image class="message-common__arrow" src="../static/backCopy.png" mode="widthFix"></image>
        </view>
      </view> -->
      <view class="operation">
        <!-- <view class="title" @click="handleRemoveTopic">智能消错题</view> -->
        <view class="sub">
          <view class="sub-common sub-top" @click="knowledgeJump">
            薄弱知识点<text v-if="knowledges">
              ({{ knowledges }}个)
            </text>
          </view>
          <view class="sub-common sub-down" @click="examJump">
            <image class="sub-down__vip" src="../../static/vip.png" mode="widthFix" />考试错题
          </view>
        </view>
      </view>
    </view>
    <view class="sticky">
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
    <view v-if="questions && questions.length" class="questions">
      <QuestionCard v-for="(item, index) in questions" :key="item.qid" :page-type="pageType" :detail="item" :questions="questions" :index="index" @check-change="checkChange" />
    </view>
    <Empty v-else margin-top="160rpx" />
    <view class="bottom">
      <view v-show="pageType === 0" class="btns">
        <view class="btns-common btns-online" @click="selectQuestion('online')">
          选择错题在线练习
        </view>
        <!-- <view class="btns-common btns-print" @click="selectQuestion('print')">
          选择错题打印练习
        </view> -->
      </view>
      <view v-show="pageType === 1" class="btn_confirm">
        <view class="check" @click="handleAllCheck">
          <img :src="isAllCheck ? circleImg : defaultsCircleImg" alt="">
          <span>全选</span>
        </view>
        <view class="operation">
          <span class="cancel" @click="handleCancel">取消</span>
          <span class="confirm" @click="handleConfirm">{{ operationType === 'online' ? '开始练习' : '确认并生成' }} {{ `(${checkedNum || 0})` }}</span>
        </view>
      </view>
    </view>
    <DateRange v-model:show-mutible-date="showMutibleDate" mode="date" :start-date="startDate" :end-date="endDate" @on-selected="dateSelected" />
  </view>
</template>

<script>
import { DifficultyType, TimeRange } from '../constants/enum'
import QuestionCard from '../components/questionCard.vue'
import empty from '../../components/empty.vue'
import dateRange from '../../components/datepickerRange.vue'
import { isHFSApp, isHFSParent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { QuestionCard, Empty: empty, DateRange: dateRange },
  data() {
    return {
      searchParams: {
        source: '',
        difficulty: '',
        timer: '',
      },
      pageType: 0, // 0: 选择错题 1: 确认并生成
      isAllCheck: false, // 全选状态
      checkedNum: 0, // 当前选中的item的数量
      circleImg: require('../static/p_circle.png'),
      defaultsCircleImg: require('../static/default_circle.png'),
      questions: [], // 错题列表
      knowledges: 0, // 薄弱知识点
      dropdownMenu: [
        {
          key: 'source',
          options: [
            { text: '全部来源', value: '' },
            { text: '考试错题', value: 'exam' },
            { text: '拍照错题', value: 'pic' },
            { text: '练习错题', value: 'practice' },
          ],
        },
        {
          key: 'difficulty',
          options: DifficultyType,
        },
        {
          key: 'timer',
          options: TimeRange,
        },
      ],
      subject: '',
      operationType: '', // 底部按钮操作类型，online：在线练习，print导出
      options: {},
      pageData: {
        page: 1,
        limit: 10,
        total: 0,
      },
      startDate: null, // 默认显示的开始日期，可空
      endDate: null, // 默认显示的结束日期，可空
      showMutibleDate: false,
    }
  },
  computed: {
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    isMember() {
      return this.userInfo.isMember
    },
    isHFSApp() {
      return isHFSApp()
    },
    isHFSParent() {
      return isHFSParent()
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  onLoad(options) {
    const { subject } = options
    this.options = options
    // 设置页面标题
    if (subject) {
      this.subject = subject
      uni.setNavigationBarTitle({ title: this.subject })
    }
    // 获取错题列表
    this.getList()
  },
  onReachBottom() {
    if (this.questions.length < this.pageData.total) {
      this.pageData.page++
      this.getList()
    }
    else {
      uni.showToast({ title: '没有更多了', icon: 'none' })
    }
  },
  onShow() {
    this.isAllCheck = true
    this.handleAllCheck()
  },
  methods: {
    handleCancel() {
      this.pageType = 0
      this.isAllCheck = true
      this.handleAllCheck()
    },
    // 在线消错题
    handleRemoveTopic() {
      uni.showToast({ title: '敬请期待～', icon: 'none' })
    },
    selectQuestion(type) {
      if (type === 'print') {
        return uni.showToast({ title: '敬请期待', icon: 'none' })
      }
      this.pageType = 1
      this.operationType = type
    },
    // selectQuestion() {},
    // 选择完错题，确定
    handleConfirm() {
      if (this.checkedNum === 0) {
        uni.showToast({ title: '请选择错题', icon: 'none' })
        return
      }
      this.operationType === 'online' ? this.handleOnline() : this.handlePrint()
    },
    // 在线练习
    handleOnline() {
      const checkList = []
      this.questions.forEach((item) => {
        if (item.checked) {
          const { myAnswer, ...rest } = item
          checkList.push(rest)
        }
        item.questions.forEach((v) => {
          if (v.checked) {
            const { myAnswer, ...rest } = v
            checkList.push(rest)
          }
        })
      })
      uni.navigateTo({
        url: `/questionPages/question/review?subject=${this.subject}`,
        success: (res) => {
          res.eventChannel.emit('getQuestions', { questions: checkList })
        },
      })
    },
    // 错题打印
    async handlePrint() {
      // 查找选中的错题
      const checkList = []
      this.questions.forEach((item) => {
        if (item.checked)
          checkList.push(item)
        item.questions.forEach((v) => {
          if (v.checked)
            checkList.push(v)
        })
      })
      const params = {
        subject: this.subject,
        type: 'offline',
        questions: checkList.map((item) => {
          return { id: item.source === 'recommend' ? item.id : item.qid, source: item.source }
        }),
      }
      const res = await uni.$http.post('/v3/cuoti/paper-export', params)
      const id = res.data
      // 必传：pid、isHFSVIPMember 选传：subject、roleType、pdfName
      nativeBridge.callHandler('adJump', JSON.stringify({ mode: 1, target: `${feConfig.m2domain}/#/book/preview?pid=${id}&subject=${this.subject}` }))
    },
    // item选中状态改变
    checkChange() {
      this.getCheckedNum()
    },
    // 计算选中数量
    getCheckedNum() {
      let allNum = 0
      let checkedNum = 0
      this.questions.forEach((item) => {
        allNum = allNum + 1
        checkedNum = (item.checked ? checkedNum + 1 : checkedNum)
        if (item.questions && item.questions.length) {
          item.questions.forEach((v) => {
            allNum = allNum + 1
            checkedNum = (v.checked ? checkedNum + 1 : checkedNum)
          })
        }
      })
      this.checkedNum = checkedNum
      this.isAllCheck = (checkedNum === 0 ? false : (checkedNum === allNum))
    },
    // 全选
    handleAllCheck() {
      let checkedNum = 0
      this.isAllCheck = !this.isAllCheck
      this.questions.forEach((item) => {
        item.checked = this.isAllCheck
        if (this.isAllCheck)
          checkedNum = checkedNum + 1
        if (item.questions && item.questions.length) {
          item.questions.forEach((v) => {
            v.checked = this.isAllCheck
            if (this.isAllCheck)
              checkedNum = checkedNum + 1
          })
        }
      })
      this.checkedNum = checkedNum
    },
    // 筛选条件改变
    dropdownMenuChange(optionsItem, item) {
      // 自定义时间
      if (item.key === 'timer' && this.searchParams[item.key] === -1) {
        this.customTimeClick(true)
        return
      }
      // 考试错题
      if (!this.isMember && optionsItem.value === 'exam') {
        this.goPay()
        return
      }
      this.resetData()
      this.getList()
    },
    // 自定义弹出框确定
    dateSelected(time) {
      if (time) {
        const { start, end } = time
        this.searchParams.startTime = start
        this.searchParams.endTime = end
        this.resetData()
        this.getList()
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
      this.questions = []
      this.knowledges = 0
      this.weekTodo = 0
      this.pageData = {
        page: 1,
        limit: 10,
        total: 0,
      }
    },
    // 根据学科获取错题列表
    async getList() {
      const { page, limit } = this.pageData
      const { timer, ...searchParams } = this.searchParams
      const params = {
        page,
        limit,
        subject: this.subject,
        status: 1, // 1:错题，2：回收站
        grade: this.options.grade,
        ...searchParams,
      }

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
      uni.$http.get('/v3/cuoti/list', params).then((res) => {
        const { questions = [], knowledges = 0, weekTodo = 0, total = 0 } = res.data
        const arr = questions.map((item) => {
          return { ...item, checked: false, questions: [], extend: false }
        })
        this.questions = this.questions.concat(arr)
        this.knowledges = knowledges
        this.weekTodo = weekTodo
        this.pageData.total = total
      })
    },
    // 薄弱知识点跳转
    knowledgeJump() {
      uni.navigateTo({ url: `/questionPages/question/knowledge?subject=${this.subject}&grade=${this.options.grade}` })
    },
    // 考试错题跳转
    examJump() {
      if (!this.isMember) {
        return this.goPay('aictb_xkct_ksct_pay')
      }
      uni.navigateTo({ url: `/questionPages/question/examQuestion?subject=${this.subject}` })
    },
    goPay(eventId) {
      if (this.isHFSApp) {
        const params = JSON.stringify({ mode: 2, target: 8, eventId, data: { eventId } })
        return nativeBridge.callHandler('adJump', params)
      }
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
  },
}
</script>

<style lang="scss" scoped>
.subject {
  min-height: 100vh;
  background-color: #f2f2f2;
  .box {
    padding: 24rpx 30rpx 36rpx 30rpx;
    background-color: #fff;
    .message {
      display: flex;
      justify-content: space-between;
      margin-bottom: 24rpx;
      background: #fff6e1;
      border-radius: 36rpx;
      padding: 18rpx 22rpx 20rpx 36rpx;
      &-common {
        display: flex;
        align-items: center;
        &__icon {
          width: 24rpx;
          height: 19rpx;
          margin-right: 16rpx;
        }
        &__title {
          font-size: 25rpx;
          color: #00C196;
        }
        &__sub {
          font-size: 30rpx;
          font-weight: 500;
          color: #00C196;
        }
        &__arrow {
          margin-left: 10rpx;
          width: 26rpx;
          height: 26rpx;
        }
      }
    }

    .operation {
      display: flex;
      justify-content: space-between;
      width: 100%;
      .title {
        width: 336rpx;
        height: 162rpx;
        background: url("../static/subject_bgc.png") no-repeat;
        background-size: 100% 100%;
        padding: 53rpx 0 0 32rpx;
        font-size: 32rpx;
        font-weight: 500;
        color: #604a22;
      }
      .sub {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        &-common {
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          width: 336rpx;
          height: 76rpx;
          font-size: 27rpx;
          font-weight: 500;
          color: #00C196;
          padding: 18rpx 30rpx;
        }
        &-top {
          background: url("../static/subject_top_bgc.png") no-repeat;
          background-size: 100% 100%;
        }
        &-down {
          background: url("../static/subject_down_bgc.png") no-repeat;
          background-size: 100% 100%;
          &__vip {
            width: 32rpx;
            margin-right: 10rpx;
          }
        }
      }
    }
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
        border: 1rpx solid #e6e6e6;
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
    ::v-deep .zb-dropdown-item:nth-child(1) {
      .zb-dropdown-item__option:nth-child(2)  {
        .zb-cell__title {
          padding-left: 40rpx;
          position: relative;
          &::before {
            content: "";
            position: absolute;
            top: 14rpx;
            left: 34rpx;
            width: 30rpx;
            height: 27rpx;
            background: url("../../static/vip.png") no-repeat;
            background-size: 100% 100%;
          }
        }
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
  .questions {
    padding: 28rpx 30rpx 220rpx 30rpx;
  }
  .bottom {
    position: fixed;
    bottom: 0;
    width: 100%;
    background-color: #fff;
    padding: 34rpx 30rpx 36rpx 30rpx;
    // .checkbox {
    //   display: flex;
    //   align-items: center;
    //   padding: 34rpx 0 28rpx 0;
    //   &-img {
    //     margin-right: 14rpx;
    //     width: 26rpx;
    //     height: 26rpx;
    //   }
    //   &-text {
    //     font-size: 25rpx;
    //     color: #939393;
    //   }
    // }
    .btns {
      display: flex;
      align-items: center;
      justify-content: space-around;
      &-common {
        width: 318rpx;
        background: #00C196;
        border-radius: 32rpx;
        padding: 8rpx 20rpx 10rpx 20rpx;
        font-size: 32rpx;
        font-weight: 500;
        color: #ffffff;
        text-align: center;
      }
    }
    .btn_confirm {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 8rpx;

      .check {
        display: flex;
        align-items: center;

        img {
          width: 28rpx;
          height: 28rpx;
          margin-right: 20rpx;
        }

        span {
          font-size: 28rpx;
          color: #404040;
        }
      }
      .operation {
        display: flex;
        align-items: center;
      }

      .confirm {
        display: flex;
        align-items: center;
        padding: 8rpx 30rpx;
        font-size: 30rpx;
        color: #fff;
        border-radius: 30rpx;
        background: #00C196;
      }

      .cancel {
        display: flex;
        align-items: center;
        padding: 8rpx  30rpx;
        background-color: #e6e6e6;
        color: #666;
        border-radius: 30rpx;
        font-size: 30rpx;
        margin-right: 18rpx;
      }
    }
  }
}
</style>
