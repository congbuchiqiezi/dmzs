<template>
  <view class="smart-analyse">
    <Question v-if="questions && questions.length > 0" ref="question" v-model:questions="questions" :comment="comment" :question-field="questionField" :cur-index="curIndex" answer-field="answers" @submit-answer="submitAnswer">
      <template v-if="questions" #quesAnylysize="ques">
        <view v-if="ques.question" class="analyse">
          <view class="item answer">
            <view v-if="ques.question.quesType === 3">
              <view class="my-answer">
                <view class="title">
                  我的答案 <view v-if="!getMyAnswer(ques.question.myAnswers)">
                    ：未作答
                  </view>
                </view>
                <view v-if="!comment" class="result">
                  <view>{{ `自评结果：${result(ques.question.score).text || '错误'}` }}</view>
                  <image :src="result(ques.question.score).icon" style="width: 30rpx; height: 30rpx; margin-left: 10rpx" />
                </view>
              </view>
              <ImageRender v-if="getMyAnswer(ques.question.myAnswers)" :src="getMyAnswer(ques.question.myAnswers)" :preview-img="true" />
            </view>
            <view v-else>
              正确答案是<text style="color: #4bc25e">
                {{ ques.question.blocks.answers.join('') }}
              </text>
              {{ ques.question.myAnswers.length === 0 ? ',你未作答' : '你选择了' }}
              <text v-if="ques.question.myAnswers.length !== 0" :style="colorSyle(ques)">
                {{ mapAnswers(ques.question.myAnswers) }}
              </text>
              ,回答<text :style="colorSyle(ques)">
                {{ ques.question.score === 1 ? '正确' : '错误' }}
              </text>
            </view>
          </view>
        </view>
        <KbQuestionAnalysis :question="ques.question" />
      </template>
      <template #comment>
        <slot name="comment" />
      </template>
    </Question>
    <view v-if="requested && questions.length === 0" class="smart-analyse-img">
      <image src="../static/practice/empty.png" />
      <view style="margin-top: 24rpx">
        {{ type === 'wrong' ? '你很优秀，暂无错题' : '暂无试题' }}
      </view>
    </view>
  </view>
</template>

<script>
import imageRender from '../../components/imageRender.vue'
import kbQuestionAnalysis from '../../components/kbQuestionAnalysis.vue'
import question from './question.vue'

export default {
  components: { Question: question, ImageRender: imageRender, KbQuestionAnalysis: kbQuestionAnalysis },
  props: {
    options: {
      type: Object,
      default: () => {},
    },
    comment: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      scores: [
        { score: 1, text: '正确', icon: require('../static/practice/comment_right.png') },
        { score: 0.5, text: '半对', icon: require('../static/practice/comment_half_right.png') },
        { score: 0, text: '错误', icon: require('../static/practice/comment_wrong.png') },
      ],
      questionField: 'questionAnswerObj',
      curIndex: 0,
      title: '',
      practiceId: '',
      questions: [],
      type: 'all',
      requested: false,
    }
  },
  computed: {
    getMyAnswer() {
      return (answers) => {
        return (answers && answers.map(item => (item.value)).join('')) || ''
      }
    },
    mapAnswers() {
      return (answers) => {
        return (answers && answers.map(item => (item.value)).join('')) || ''
      }
    },
    result() {
      return (score) => {
        return this.scores.find(item => item.score === score) || this.scores[2]
      }
    },
  },
  async beforeMount() {
    const { index = 0, practiceId = '', examId = '', from = 1, questions = [], type = 'all' } = this.options
    this.curIndex = Number.parseInt(index)
    this.type = type
    const practiceType = ['mentorings', 'specifics'][from]
    if (this.comment) {
      await this.getSmartAnalyses(practiceId, practiceType, questions)
    }
    else {
      await this.getPractice(practiceId, examId, practiceType)
    }
    this.requested = true
  },
  methods: {
    submitAnswer(questions) {
      uni.$emit('submitAnswer', questions)
      uni.navigateBack()
    },
    toComment(index) {
      this.$refs.question.toComment(index)
    },
    colorSyle(ques) {
      return { color: (ques.question.score === 1 ? '#4bc25e' : '#FF4D2B') }
    },
    async getSmartAnalyses(practiceId, practiceType, practicesQues) {
      try {
        const res = await uni.$http.get(`/v2/practices/${practiceType}/${practiceId}/analyses?withObjs=1`)
        const { data = [] } = res || {}
        if (data.length === 0) {
          return
        }
        this.questions = []
        practicesQues.forEach((cur) => {
          const { answers = [], [this.questionField]: questionObj = { refer_exampapers: [] }, ...arg } = data.find((item) => {
            const { score = 0, questionId = '' } = item || {}
            return this.type === 'all' ? cur.questionId === questionId : (score !== 1 && cur.questionId === questionId)
          }) || {}
          if (questionObj.blocks) {
            cur.file && Object.assign(answers, [{ type: 'image', value: cur.file.url, name: cur.file.name }])
            questionObj.blocks = Object.assign({}, cur.questionObj.blocks, questionObj.blocks)
            questionObj.refer_exampapers = questionObj.refer_exampapers.map(item => item.name)
            this.questions.push({ startTime: cur.startTime || new Date().getTime(), duration: cur.duration || 0, answers, [this.questionField]: questionObj, ...arg })
          }
        })
        this.curIndex = Math.max(0, Math.min(this.curIndex, this.questions.length - 1))
      }
      catch {
      }
    },
    async getPractice(practiceId, examId, practiceType) {
      try {
        const res = await uni.$http.get(`/v2/practices/${practiceType}/${practiceId}/questions${uni.$u.queryParams({ examId })}`)
        await this.getSmartAnalyses(practiceId, practiceType, res.data || [])
      }
      catch {
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.analyse {
    .item {
        color: #282423;
        font-size: 26rpx;
        margin-bottom: 30rpx;
    }
    .title {
        height: 80rpx;
        position: relative;
        color: #333333;
        font-size: 30rpx;
        padding-left: 20rpx;
        display: flex;
        align-items: center;
        &::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          transform: translateY(-50%);
          width: 4rpx;
          height: 26rpx;
          background: #FFBF00;
        }
    }
    .my-answer,.result {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
}
.smart-analyse-img {
    position: absolute;
    display: flex;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    flex-direction: column;
    align-items: center;
    image {
        width: 474rpx;
        height: 328rpx;
    }
    view {
        margin-top: 24rpx;
        font-size: 40rpx;
        color: #ffba1d;
    }
}
.smart-analyse::v-deep .kb-analysis {
    &__knowledges, &__explan, &__solu, &__answers, &__comment, &__source {
    padding: 0 30rpx;
    }
    [class$="-title"] {
    position: relative;
    &::before {
        content: '';
        position: absolute;
        left: -30rpx;
        top: 50%;
        transform: translateY(-50%);
        display: inline-flex;
        width: 15rpx;
        height: 15rpx;
        background: #ffba1d;
        border-radius: 50%;
        margin-right: 10rpx;
    }
    }
}
</style>
