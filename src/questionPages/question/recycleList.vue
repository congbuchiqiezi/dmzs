<template>
  <view class="recycle">
    <view v-if="!isExamType" class="tabs">
      <Tabs :list="allSubjects" @change="subjectClick" />
    </view>
    <view v-if="questionsNum">
      <view class="content" :class="{ examContent: isExamType }">
        <view v-if="isExamType" class="content-sum">
          <text class="name">
            {{ `${exams.name}` }}
          </text>
          <text>{{ `${questionsNum}道错题` }}</text>
        </view>
        <view v-else class="content-sum">
          {{ `共消除${pageData.total}道错题` }}
        </view>
        <view class="content-list">
          <QuestionCard v-for="(item, index) in questions" :key="item.qid" :detail="item" :questions="questions" :index="index" :hidden-status="1" :show-recommend="false" />
        </view>
      </view>
      <!-- 底部按钮 -->
      <view v-if="isExamType" class="bottom">
        <view class="btns">
          <view class="btns-common btns-online" @click="startPractice">
            开始复习
          </view>
        </view>
      </view>
    </view>
    <Empty v-else margin-top="260rpx" />
  </view>
</template>

<script>
import Tabs from '../../components/tabs.vue'
import QuestionCard from '../components/questionCard.vue'
import empty from '../../components/empty.vue'

export default {
  components: { Tabs, QuestionCard, Empty: empty },
  data() {
    return {
      allSubjects: getApp().globalData.allSubjects,
      questions: [],
      options: {},
      subject: '',
      type: '',
      exams: {},
      pageData: {
        page: 1,
        limit: 10,
        total: 0,
      },
    }
  },
  computed: {
    questionsNum() {
      return this.questions.filter(item => !item.hidden).length
    },
    isExamType() {
      return this.type === 'exam'
    },
  },
  onLoad(options) {
    this.options = options
    const { subject, title = '', type = 'recycle' } = options
    this.type = type
    this.subject = subject || this.allSubjects[0].subject
    title && uni.setNavigationBarTitle({ title })
    if (this.isExamType) {
      const eventChannel = this.getOpenerEventChannel()
      eventChannel.on('examDetail', (data) => {
        const { exams = {} } = data
        this.exams = exams
        this.questions = exams.questions || []
      })
    }
    else {
      this.getList()
    }
  },
  // 上拉加载
  onReachBottom() {
    if (this.questions.length < this.pageData.total) {
      this.pageData.page++
      this.getList()
    }
    else {
      uni.showToast({ title: '没有更多了', icon: 'none' })
    }
  },
  methods: {
    resetData() {
      this.questions = []
      this.pageData = {
        page: 1,
        limit: 10,
        total: 0,
      }
    },
    subjectClick({ subject }) {
      this.subject = subject
      this.resetData()
      this.getList()
    },
    // 根据学科获取错题列表
    async getList() {
      const { page, limit } = this.pageData
      const params = {
        page,
        limit,
        subject: this.subject,
        status: 2, // 1:错题，2：回收站
      }
      const res = await uni.$http.get('/v3/cuoti/list', params)
      const { questions = [], total = 0 } = res.data
      this.questions = this.questions.concat(questions)
      this.pageData.total = total
    },
    startPractice() {
      const checkList = this.questions.map(({ myAnswer, ...rest }) => rest)
      uni.navigateTo({
        url: `/questionPages/question/review?type=exam&subject=${this.subject}`,
        success: (res) => {
          res.eventChannel.emit('getQuestions', { questions: checkList })
        },
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.recycle {
  min-height: 100vh;
  background: #f2f2f2;
  overflow: hidden;
    .tabs {
        background-color: #fff;
        padding-left: 30rpx;
        border-bottom: 1rpx solid #e6e6e6;
    }
    .content {
        padding: 30rpx 30rpx 77rpx 30rpx;
        &-sum {
            font-size: 30rpx;
            color: #282423;
            margin-bottom: 18rpx;
            .name {
                margin-right: 10rpx;
            }
        }
    }
    .examContent {
        padding-bottom: 160rpx;
    }

  .bottom {
    position: fixed;
    bottom: 0;
    width: 100%;
    background-color: #fff;
    padding: 34rpx 30rpx 36rpx 30rpx;
        .btns {
            display: flex;
            align-items: center;
            justify-content: space-around;
            &-common {
                width: 100%;
                background: #ffba1d;
                border-radius: 32rpx;
                padding: 10rpx 20rpx;
                font-size: 32rpx;
                font-weight: 500;
                color: #ffffff;
                text-align: center;
            }
        }
    }
}
</style>
