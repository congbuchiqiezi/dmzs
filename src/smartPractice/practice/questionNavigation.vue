<template>
  <view class="navigation">
    <view class="item">
      <view>{{ titleContent }}</view>
      <view class="status">
        <view>已完成</view>
        <view>未完成</view>
      </view>
    </view>
    <view v-if="kgQues.length !== 0">
      <text class="title">
        客观题：自动批改
      </text>
      <view class="options options-left">
        <view v-for="(item, index) in kgQues" :key="index" class="option" :class="item.answer && item.answer.length !== 0 ? 'answer' : 'no-answer'" @click="goPractice(item)">
          {{ item.index + 1 }}
        </view>
      </view>
    </view>
    <view v-if="selfQues.length !== 0">
      <text class="title">
        解答题&主观题等：提交后需要你自己自评
      </text>
      <!-- 主观题 -->
      <view class="options options-left">
        <view v-for="(item, index) in selfQues" :key="index" class="option" :class="item.file ? 'answer' : 'no-answer'" @click="goPractice(item)">
          {{ item.index + 1 }}
        </view>
      </view>
    </view>
    <view v-if="questions.length > 0" class="submit" @click="submit()">
      提交答题
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :round="popup.round">
      <view class="navigation-popup">
        <view class="navigation-popup__title">
          提示
        </view>
        <view class="navigation-popup__content">
          {{ popup.content }}
        </view>
        <view class="navigation-popup__button">
          <view class="cancel btn" @click="popup.show = false">
            取消
          </view>
          <view class="confirm btn" @click="confirm()">
            确认
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { tellQuestionType, uploadFile } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      from: 1,
      selfQues: [],
      kgQues: [],
      questionField: 'questionObj',
      questions: [],
      practiceId: '',
      titleContent: '智能练习',
      subject: 0,
      time: 0,
      subjects: {
        0: '全部',
        1: '语文',
        2: '数学',
        3: '英语',
        4: '物理',
        5: '化学',
        6: '生物',
        7: '政治',
        8: '历史',
        9: '地理',
        10: '其它',
        101: '推荐课',
        102: '公开课',
      },
      popup: {
        show: false,
        round: 20,
        mode: 'center',
        content: '确认提交答案吗？',
      },
    }
  },
  computed: {
    submissions() {
      const submissions = []
      for (let index = 0; index < this.questions.length; index++) {
        const { [this.questionField]: questionObj = { blocks: { types: [] }, type: '' }, answer = '', file = { url: '' }, startTime = new Date().getTime(), duration: countTime = 0, questionId = 0 } = this.questions[index] || {}
        if (!questionId || questionId === 0) {
          continue
        }
        const quesType = tellQuestionType({ blocks: questionObj.blocks, type: questionObj.type })
        if (quesType === 3) {
          submissions.push({ quesType, startTime, answers: file.url ? [{ name: file.name, type: 'image', value: file.url }] : [], duration: countTime * 1000, id: questionId })
          continue
        }
        const answersArr = answer.split(',').sort().join('')
        submissions.push({ quesType, startTime, answers: [{ type: 'choice', value: answersArr }], duration: countTime * 1000, id: questionId })
      }
      return submissions
    },
    practiceType() {
      return ['mentorings', 'specifics'][this.from] || 'specifics'
    },
  },
  async onLoad() {
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('args', (data) => {
      this.practiceId = data[0]
      this.from = Number.parseInt(data[2])
      this.getPracticeDetail(data[1])
    })
    uni.$on('submitAnswer', (data) => {
      this.submitAnswer(data)
    })
  },
  methods: {
    confirm() {
      this.popup.show = false
      if (this.from === 1) {
        if (this.selfQues.length === 0) {
          this.submitAnswer(this.questions)
          return
        }
        uni.setStorageSync('options', [{ questions: this.questions, practiceId: this.practiceId }])
        uni.redirectTo({ url: '/smartPractice/practice/selfeComment' })
      }
      else {
        this.submitAnswer(this.questions)
      }
    },
    async submitAnswer(questions) {
      const res = await uni.$http.get(`/v2/practices/${this.practiceType}/${this.practiceId}/analyses?withObjs=1`)
      const { data: objsData = [] } = res || {}
      uni.showLoading()
      try {
        for (let index = 0; index < this.submissions.length; index++) {
          const { answers = [], id: questionId = '', quesType = 0 } = this.submissions[index] || {}
          const { value = '', name = '' } = answers[0] || {}

          if (quesType === 3) {
            value && (answers[0].value = await uploadFile({ url: value, name }, { keyPrefix: 'znlx' }, true))
            const { score = 0 } = questions.find(item => item.questionId === questionId)
            this.$set(this.submissions[index], 'score', score)
            continue
          }
          const { blocks: answerBlocks = {} } = objsData.find(item => item.questionId === questionId).questionAnswerObj || {}
          const lastScore = Array.isArray(answerBlocks.answers) ? answerBlocks.answers.sort().join('') === value ? 1 : 0 : answerBlocks.answers.includes(value) ? 1 : 0
          this.$set(this.submissions[index], 'score', lastScore)
        }
        await this.postAnswer(this.submissions)
      }
      catch {
      }
      finally {
        uni.hideLoading()
      }
    },
    async postAnswer() {
      try {
        const { code = 1 } = await uni.$http.post(`/v2/practices/${this.practiceType}/${this.practiceId}/response`, { submissions: JSON.stringify(this.submissions) })
        if (code === 0) {
          if (this.from === 1) {
            const params = { practiceId: this.practiceId, time: this.time, subject: this.subject, from: 1 }
            uni.redirectTo({ url: `/smartPractice/practice/report?${uni.$u.queryParams(params)}` })
          }
          uni.showToast({ title: '提交成功', duration: 500 })
        }
      }
      catch {
      }
    },
    async getPracticeDetail(questions) {
      try {
        this.questions = questions
        for (let index = 0; index < this.questions.length; index++) {
          const ques = this.questions[index]
          this.$set(ques, 'index', index)
          const { [this.questionField]: questionObj = { blocks: { types: [] }, type: '' } } = ques || {}
          const type = tellQuestionType({ blocks: questionObj.blocks, type: questionObj.type })
          if (type === 1 || type === 2) {
            this.kgQues.push(ques)
          }
          else {
            this.selfQues.push(ques)
          }
        }
        if (this.from === 1) {
          const { data = {} } = await uni.$http.get(`/v2/practices/specifics/${this.practiceId}/detail`)
          this.subject = data.subject
          this.time = data.time
          this.titleContent = `${this.subjects[data.subject] || ''}智能练习：${this.$u.timeFormat(data.time, 'yyyy-mm-dd')}`
        }
      }
      catch {
      }
    },
    submit() {
      const item = this.submissions.find(item => (!item.answers || item.answers.length === 0 || item.answers[0].value.length === 0))
      this.popup.content = `${item ? '您还有题目未完成,' : ''}确认提交吗？`
      this.popup.show = true
    },
    goPractice(ques) {
      const pos = this.questions.findIndex((item) => {
        return item.questionId === ques.questionId
      })
      uni.$emit('switchQues', { index: Math.max(0, pos) })
      uni.navigateBack()
    },
  },
}
</script>

<style lang="scss" scoped>
.navigation {
    height: 100vh;
    font-size: 25rpx;
    color: #333333;
    margin-right: 9px;
    padding: 30rpx 30rpx 0;
    .item {
        display: flex;
        align-items: center;
        color: #939393;
        justify-content: space-between;
    }
    .status {
        display: flex;
        align-items: center;
        :first-child::before {
            content: '';
            display: inline-flex;
            width: 20rpx;
            height: 20rpx;
            margin-right: 10rpx;
            background: #ffba1d;
            border-radius: 15rpx;
        }
        :last-child::before {
            display: inline-flex;
            content: '';
            width: 20rpx;
            height: 20rpx;
            margin: 0 15rpx;
            background: #ffffff;
            border-radius: 15rpx;
            border: 1rpx solid #939393;
        }
    }
    .title {
        display: flex;
        margin-top: 30rpx;
        font-size: 30rpx;
    }
    .options {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        &-left {
            justify-content: left;
        }
    }
    .option {
        margin: 20rpx 30rpx;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 60rpx;
        height: 60rpx;
        border-radius: 100rpx;
    }
    .answer {
        background: #ffba1d;
        color: white;
    }
    .no-answer {
        background: #ffffff;
        border: 1rpx solid #939393;
        color: #939393;
    }
    .submit {
        display: flex;
        align-items: center;
        justify-content: center;
        position: fixed;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 80rpx;
        color: white;
        background-color: #ffba1d;
        font-size: 32rpx;
    }
    &-popup {
      width: 650rpx;
      padding: 36rpx 46rpx 42rpx;
      &__title {
        font-size: 34rpx;
        font-weight: 500;
        color: #333333;
        margin-bottom: 24rpx;
        text-align: center;
      }
      &__content {
        font-size: 32rpx;
        color: #333333;
        line-height: 45rpx;
        margin-bottom: 45rpx;
        text-align: center;
      }
      &__button {
        display: flex;
        justify-content: space-between;
        .btn {
          width: 260rpx;
          height: 72rpx;
          font-size: 32rpx;
          font-weight: 500;
          border-radius: 41rpx;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .cancel {
          color: #ffba1d;
          background: #fff6e1;
        }
        .confirm {
          color: #fff6e1;
          background: #ffba1d;
        }
      }
    }
}
</style>
