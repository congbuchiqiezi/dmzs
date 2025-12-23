<template>
  <view class="index">
    <QuestionInteractive ref="questionInteractive" :questions="practice.questions" :node-name="practice.nodeName" :is-answer="false" @submit="submitPractice">
      <template #prefix="{ props }">
        <view class="index-time">
          <view>用时：{{ $u.timeFormat(takeTime * 1000, 'MM:ss') }}</view>
          <view class="card" @click="showAnswer">
            答题卡
          </view>
        </view>
        <view class="index-type">
          {{ props.type }}
        </view>
      </template>
      <template #button="{ props }">
        <view v-if="props.question._isErrorBook" class="index-add">
          <u-icon name="checkmark-circle" size="32rpx" color="#FFBA1D" /><text class="text">
            已添加
          </text>
        </view>
        <view v-else class="index-add" @click="addErrorBook(props.question)">
          <u-icon name="plus-circle" size="32rpx" color="#00C196" /><text class="text">
            加错题本
          </text>
        </view>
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
import questionInteractive from '@/components/questionInteractive.vue'
import { isHFSApp, nativeBridge, tellQuestionType, uploadFile } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { QuestionInteractive: questionInteractive },
  data() {
    return {
      practice: {},
      takeTime: 0,
      questions: [],
      popup: {
        show: false,
        round: 20,
        mode: 'center',
      },
    }
  },
  async onLoad(options) {
    await this.getQuestion(options.id)
  },
  mounted() {
    this.countTime()
  },
  methods: {
    // 获取练习题目
    async getQuestion(id) {
      const res = await uni.$http.get(`/v3/practice?id=${id}`)
      this.practice = res.data
    },
    // 提交答案
    async submitAnswer() {
      const params = {
        id: this.practice.id,
        takeTime: this.takeTime,
        questions: [],
      }
      for (let i = 0; i < this.questions.length; i++) {
        const { id, score, answer = '', file, blocks } = this.questions[i]
        const questionType = tellQuestionType(this.questions[i])
        params.questions[i] = { id, score, answer }
        // 单选题
        if (questionType === 1) {
          params.questions[i].score = answer ? blocks.answers.includes(answer) ? 1 : 0 : -1
          continue
        }
        // 多选题
        if (questionType === 2) {
          params.questions[i].score = answer ? blocks.answers.sort().join() === answer.split(',').sort().join() ? 1 : 0 : -1
          continue
        }
        // 主观题
        params.questions[i].answer = await uploadFile(file)
      }
      try {
        await uni.$http.post('/v3/practice/submit', params)
        this.popup.show && (this.popup.show = false)
        uni.$u.toast('提交成功')
        isHFSApp() && nativeBridge.callHandler('commitPointsTask', JSON.stringify({ taskId: 9 })) // 成长任务2
        isHFSApp() && nativeBridge.callHandler('commitPointsTask', JSON.stringify({ taskId: 21 })) // 每周任务
        uni.redirectTo({
          url: `/practicePages/practice/singleReport?id=${this.practice.id}&popup=true`,
        })
      }
      catch (err) {
        uni.$u.toast(err.message || '提交失败')
      }
    },
    showAnswer() {
      this.$refs.questionInteractive.showAnswer()
    },
    // 计时
    async countTime() {
      this.takeTime++
      uni.$u.sleep(1000).then(() => {
        this.countTime()
      })
    },
    // 加入错题本
    async addErrorBook(question) {
      const { id: qid, type: qtype, knowledges } = question
      const params = {
        qid,
        subject: this.practice.subject,
        grade: getApp().globalData.grade,
        qtype,
        knowledges: knowledges.map((item) => {
          const { id, name, chance, score } = item
          return { id, name, chance, score }
        }),
      }
      try {
        await uni.$http.post('/v3/cuoti/practice', params)
        question._isErrorBook = true
        uni.$u.toast('添加成功')
      }
      catch {
        uni.$u.toast('添加失败')
      }
    },
    // 点击提交
    async submitPractice(questions) {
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
    padding: 25rpx 30rpx 0;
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
        .submit {
          color: #fff6e1;
          background: #ffba1d;
        }
      }
    }
  }
</style>
