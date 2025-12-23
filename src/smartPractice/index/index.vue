<template>
  <view class="smart">
    <Question v-model:questions="questions" :cur-index="curIndex" :practice="true" :show-submit="!subQues" @submit="submit" />
    <view v-if="subQues" class="smart-go-submit" @click="submit(subQues)">
      去提交
    </view>
  </view>
</template>

<script>
import question from '../components/question.vue'

export default {
  components: { Question: question },
  data() {
    return {
      from: 1,
      curIndex: 0,
      title: '',
      practiceId: '',
      questions: [],
      subQues: undefined,
    }
  },
  async onLoad(options) {
    this.curIndex = Number.parseInt(options.index || 0)
    this.from = options.from || 1
    this.practiceId = options.practiceId
    this.getPractice(options.examId)
  },
  methods: {
    submit(ques) {
      this.subQues = ques
      // 自主练习跳转到题目导航页面
      uni.navigateTo({
        url: '/smartPractice/practice/questionNavigation',
        success: (res) => {
          res.eventChannel.emit('args', [this.practiceId, this.subQues, this.from])
        },
      })
    },
    async getPractice(examId) {
      try {
        const practiceType = ['mentorings', 'specifics'][this.from]
        // from: 0- 老师辅导练习， 1-自主练习
        const res = await uni.$http.get(`/v2/practices/${practiceType}/${this.practiceId}/questions${uni.$u.queryParams({ examId })}`)
        this.questions = res.data || []
      }
      catch {
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.smart-go-submit {
    position: fixed;
    padding: 24rpx 12rpx;
    right: 0;
    bottom: 180rpx;
    border-radius: 10rpx 0 0 10rpx;
    font-size: 25rpx;
    color: #ffba1d;
    background: #FFF0D3;
    letter-spacing: 3px;
    writing-mode: vertical-lr;
}
</style>
