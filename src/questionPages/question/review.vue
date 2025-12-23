<template>
  <view class="index">
    <QuestionInteractive ref="questionInteractive" :questions="questions" :is-answer="isRecordType" answer-field="myAnswer" :is-mark="isRecordType" @submit="submitPractice">
      <template #prefix="{ props }">
        <view class="index-time">
          <view v-if="!isRecordType">
            用时：{{ $u.timeFormat(takeTime * 1000, 'MM:ss') }}
          </view>
          <view class="card" @click="showAnswer">
            答题卡
          </view>
        </view>
        <view class="index-type">
          {{ props.type }}
        </view>
      </template>
      <template v-if="isRecordType" #suffix="{ props }">
        <view class="analysis-suffix">
          <view class="analysis-suffix__list">
            <view v-for="(item, index) in judgeList" :key="index" class="list-item" :class="{ active: item.value === props.question.score }" @click="judgeClick(props.question, item.value)">
              <image class="list-item__icon" :src="item.icon" />
              <text class="list-item__label">
                {{ item.label }}
              </text>
            </view>
          </view>
        </view>
      </template>
      <template #button="{ props }">
        <template v-if="props.question.qid">
          <view v-if="props.question.status && props.question.status === 2" class="index-add" @click="updataStatus(props.question, 1)">
            <u-icon name="checkmark-circle" size="32rpx" color="#00C196" /><text class="text">
              已掌握
            </text>
          </view>
          <view v-else class="index-add" @click="updataStatus(props.question, 2)">
            <text class="text">
              标记掌握
            </text>
          </view>
        </template>
      </template>
    </QuestionInteractive>

    <u-popup :show="popup.show" :mode="popup.mode" :round="popup.round">
      <view class="index-popup">
        <view class="index-popup__title">
          提示
        </view>
        <view class="index-popup__content">
          你有未作答题目，确定提交吗？
        </view>
        <view class="index-popup__button">
          <view class="cancel btn" @click="popup.show = false">
            取消
          </view>
          <view class="submit btn" @click="submitAnswer">
            确认
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import questionInteractive from '../../components/questionInteractive.vue'
import { tellQuestionType, uploadFile } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { QuestionInteractive: questionInteractive },
  data() {
    return {
      questions: [], // 准备练习的错题列表
      takeTime: 0,
      popup: {
        show: false,
        round: 20,
        mode: 'center',
      },
      subject: '',
      options: {},
      judgeList: [
        {
          label: '我答对了',
          icon: require('../../practicePages/static/right.png'),
          value: 1,
        },
        {
          label: '部分正确',
          icon: require('../../practicePages/static/dimidiate.png'),
          value: 0.5,
        },
        {
          label: '我答错了',
          icon: require('../../practicePages/static/error.png'),
          value: 0,
        },
      ],
      isMark: false,
    }
  },
  computed: {
    isRecordType() {
      return this.options.type === 'record'
    },
  },
  onLoad(options) {
    this.options = options
    if (options.subject)
      this.subject = options.subject
    if (this.isRecordType) {
      this.getReport(options.pid)
    }
    else {
      const eventChannel = this.getOpenerEventChannel()
      eventChannel.on('getQuestions', (data) => {
        this.questions = data.questions
        !this.isRecordType && this.countTime()
      })
    }
  },

  methods: {
    // 获取练习报告
    async getReport(id) {
      const url = `/v3/cuoti/paper/question?pid=${id}`
      const res = await uni.$http.get(url)
      this.questions = (res.data && res.data.questions) || []
    },
    judgeClick(questions, value) {
      questions.score = value
    },
    // 提交答案
    async submitAnswer() {
      const params = {
        takeTime: this.takeTime,
        questions: [],
      }
      for (let i = 0; i < this.questions.length; i++) {
        const { id, qid, score, myAnswer = '', answer, file, blocks, source } = this.questions[i]
        const questionType = tellQuestionType(this.questions[i])
        params.questions[i] = { id: qid || id, score, myAnswer, source }
        if (!this.isRecordType) {
          // 单选题
          if (questionType === 1) {
            params.questions[i].score = myAnswer ? (answer || blocks.answers).includes(myAnswer) ? 1 : 0 : -1
            continue
          }
          // 多选题
          if (questionType === 2) {
            const currentAnswers = source === 'exam' ? [answer.split('')] : blocks.answers
            params.questions[i].score = myAnswer ? currentAnswers.sort().join() === myAnswer.split(',').sort().join() ? 1 : 0 : -1
            continue
          }
          // 主观题
          params.questions[i].myAnswer = await uploadFile(file)
        }
      }
      if (!this.isRecordType)
        params.subject = this.subject
      if (this.isRecordType) {
        params.pid = this.options.pid
        params.questions = params.questions.map((item) => {
          const { myAnswer, ...rest } = item
          return rest
        })
        delete params.takeTime
      }
      try {
        const url = this.isRecordType ? '/v3/cuoti/paper/correct' : '/v3/cuoti/paper/submit'
        const res = await uni.$http.post(url, params)
        this.popup.show && (this.popup.show = false)
        uni.$u.toast('提交成功')
        const id = this.isRecordType ? this.options.pid : res.data
        uni.redirectTo({
          url: `/practicePages/practice/singleReport?id=${id}&type=${this.options.type || 'cuoti'}&subject=${this.subject}&title=错题复习报告`,
        })
      }
      catch (err) {
        uni.$u.toast(err.message || '提交失败')
      }
    },
    // 答题卡
    showAnswer() {
      this.$refs.questionInteractive.showAnswer()
    },
    // 已掌握/取消
    async updataStatus(question, status) {
      this.$set(question, 'status', status)
      try {
        const params = { id: question.qid || question.id, status }
        await uni.$http.post('/v3/cuoti/question/mark', params, { custom: { loading: false } })
      }
      catch (error) {
        uni.$u.toast(error.message || '操作失败')
        question.status = status === 1 ? 2 : 1
      }
    },
    // 计时
    async countTime() {
      this.takeTime++
      uni.$u.sleep(1000).then(() => {
        this.countTime()
      })
    },
    submitPractice(questions) {
      this.questions = questions
      const noAnswer = questions.some(item => !item.answer && item.score === -1)
      this.showAnswer()
      noAnswer && (this.popup.show = true)
      !noAnswer && this.submitAnswer()
    },
  },
}
</script>

<style lang="scss" scoped>
.index {
  min-height: 100vh;
  padding: 24rpx 30rpx 0;
  &-time {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 26rpx;
    color: #939393;
    margin-bottom: 20rpx;
    .card {
      font-size: 24rpx;
      color: #424242;
      margin-left: auto;
    }
  }
  &-type {
    display: inline-flex;
    font-size: 24rpx;
    color: #00C196;
    padding: 4rpx 16rpx;
    background: #E7FFFA;
    border-radius: 19rpx;
    margin-bottom: 20rpx;
  }
  &-add {
    background: #E9FFFA;
    border-radius: 32rpx;
    padding: 12rpx 34rpx;
    font-size: 30rpx;
    font-weight: 500;
    color: #00C196;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: 20rpx;
    .text {
      margin-left: 10rpx;
    }
  }
  .analysis-suffix {
    margin-top: 20rpx;
    &__list {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 40rpx;
      .list-item {
        width: 215rpx;
        height: 84rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #333333;
        background: #f6f6f6;
        border-radius: 16rpx;
        &.active {
          background: #00C196;
          color: #ffffff;
        }
        &__icon {
          width: 50rpx;
          height: 50rpx;
          margin-right: 15rpx;
        }
        &__label {
          font-size: 28rpx;
        }
      }
    }
    &__upload {
      width: calc(100vw - 60rpx);
      height: 300rpx;
      border-radius: 20rpx;
      margin-bottom: 40rpx;
    }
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
        color: #00C196;
        background: #fff6e1;
      }
      .submit {
        color: #fff6e1;
        background: #00C196;
      }
    }
  }
}
</style>
