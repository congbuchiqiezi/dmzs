<template>
  <view class="smart">
    <view v-if="question">
      <view class="content-title">
        <view class="content-title__type">
          第{{ `${index + 1}题 ${question.knowledgeName || ''}` }}
        </view>
      </view>
      <view class="content-title">
        <view class="question-type">
          {{ question.type }}
        </view>
        <view v-if="question.difficulty" class="content-title__star">
          <text class="text">
            难度
          </text>
          <image v-for="ix in question.difficulty" :key="`yellow${ix}`" class="icon" src="../static/practice/difficulty_star_yellow.png" />
          <image v-for="ix in 5 - question.difficulty" :key="`gray${ix}`" class="icon" src="../static/practice/difficulty_star_gray.png" />
        </view>
      </view>
      <QuestionRender :question="question">
        <template v-if="quesType !== 3" #option="{ props }">
          <view class="prictice-option" :class="getOptionClass(question, props, answerField)" @click="optionClick(props.opIndex)">
            <text class="prictice-option__index">
              {{ props.opIndex }}.
            </text>
            <HtmlRender :content="props.option" />
          </view>
        </template>
      </QuestionRender>
      <slot name="quesAnylysize" :question="quesAnylysize" />
      <!-- 主观题答案上传 -->
      <view v-if="quesType === 3 && practice" class="smart-suffix">
        <u-upload :file-list="fileList" :max-count="1" preview-full-image @after-read="afterRead" @delete="deletePic">
          <view class="smart-suffix__upload">
            <image class="upload-icon" src="../static/practice/photo.png" />
            <view class="upload-text">
              拍照上传答案
            </view>
          </view>
        </u-upload>
      </view>
    </view>
    <view class="footer">
      <view v-if="comment" style="display: flex; justify-content: space-between;align-items: center">
        <text class="num comment-num">
          {{ `${index + 1}/${questions.length}` }}
        </text>
        <slot name="comment" />
      </view>
      <view v-else class="content step">
        <view class="button step" :class="prevBtnClass()" @click="prevQuestion">
          上一题
        </view>
        <text class="num">
          {{ `${index + 1}/${questions.length}` }}
        </text>
        <view v-if="questions.length && (index < questions.length - 1 || showSubmit)" class="button step" @click="nextQuestion">
          {{ index === questions.length - 1 ? `${practice && '提交' || '练习报告'}` : '下一题' }}
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import questionRender from '../../components/questionRender.vue'
import htmlRender from '../../components/htmlRender.vue'
import { isHFSApp, nativeBridge, tellQuestionType } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { HtmlRender: htmlRender, QuestionRender: questionRender },
  props: {
    curIndex: {
      type: Number,
      default: 0,
    },
    questions: {
      type: Array,
      require: true,
      default: () => [],
    },
    answerField: {
      type: String,
      default: 'answer',
    },
    questionField: {
      type: String,
      default: 'questionObj',
    },
    practice: {
      type: Boolean,
      default: false,
    },
    comment: {
      type: Boolean,
      default: false,
    },
    showSubmit: {
      type: Boolean,
      default: true,
    },

  },
  emits: ['update:questions', 'submit', 'submitAnswer'],
  data() {
    return {
      notation: 'duration',
      index: 0,
    }
  },
  computed: {
    getOptionClass() {
      return (question, props, answerField) => {
        if (this.practice) {
          return { active: (question[answerField] || '').includes(props.opIndex) }
        }
        else {
          const { [answerField]: answers = [] } = this.question || {}
          const { [answerField]: blocksAnswers = [] } = this.question.blocks || {}
          return { wrong: answers.map(item => item.value).includes(props.opIndex), right: blocksAnswers && blocksAnswers[0].includes(props.opIndex) }
        }
      }
    },
    quesAnylysize() {
      const { answers = [], ...arg } = this.question || {}
      return { quesType: this.quesType, myAnswers: answers, ...arg }
    },
    curQues() {
      return (this.questions || [])[this.index] || {}
    },
    question() {
      const { [this.questionField]: questionObj = {}, ...arg } = this.curQues
      return { source: 'practice', ...questionObj, ...arg }
    },
    fileList() {
      const { file, [this.answerField]: answer } = this.question
      return (file && [file]) || (answer && [{ url: answer }]) || []
    },
    quesType() {
      const { [this.questionField]: questionObj = { blocks: { types: [] }, type: '' } } = this.curQues
      return tellQuestionType({ blocks: questionObj.blocks, type: questionObj.type })
    },
  },
  beforeMount() {
    this.index = this.curIndex
  },
  mounted() {
    this.countTime()
    uni.$on('switchQues', (param) => {
      this.index = param.index
    })
  },
  methods: {
    toComment(score) {
      this.curQues.score = score
      this.nextQuestion()
    },
    async countTime() {
      if (!this.practice) {
        return
      }
      this.startTime()
      uni.$u.sleep(1000).then(() => {
        const { duration = 0 } = this.curQues
        this.curQues.duration = duration + 1
        this.countTime()
      })
    },
    startTime() {
      if (this.practice) {
        const { startTime = 0 } = this.curQues
        !startTime && (this.curQues.startTime = new Date().getTime())
      }
    },
    async afterRead(event) {
      this.$set(this.questions[this.index], 'file', event.file)
    },
    optionClick(option) {
      if (!this.practice) {
        return
      }
      const question = this.questions[this.index]
      const typeMap = {
        1: async () => {
          const { [this.answerField]: answer = '' } = question
          !answer.includes(option) && (this.$set(question, [this.answerField], option))
          await uni.$u.sleep(200)
          this.nextQuestion()
        },
        2: () => {
          const { [this.answerField]: answer } = question
          !answer && (this.$set(question, [this.answerField], ''))
          const newAnswer = question[this.answerField].split(',').filter(Boolean)
          const index = newAnswer.indexOf(option)
          if (index > -1) {
            newAnswer.splice(index, 1)
          }
          else {
            newAnswer.push(option)
          }
          question[this.answerField] = newAnswer.sort().join(',')
        },
      }
      typeMap[this.quesType]()
    },
    deletePic() {
      const updatedQuestions = [...this.questions]
      updatedQuestions[this.index].file = ''
      updatedQuestions[this.answerField] = ''
      this.$emit('update:questions', updatedQuestions)
    },
    prevBtnClass() {
      return this.index === 0 ? 'first' : ''
    },
    nextQuestion() {
      uni.pageScrollTo({ scrollTop: 0, duration: 0 })
      const funcName = this.practice ? 'submit' : (this.comment ? 'submitAnswer' : '')
      if (this.index === this.questions.length - 1) {
        if (funcName) {
          this.$emit(funcName, this.questions)
        }
        else {
          if (isHFSApp()) {
            return nativeBridge.callHandler('goBack', 'goBack')
          }

          return window.history.go(-1)
        }
        return
      }
      this.index = Math.min(this.index += 1, this.questions.length - 1)
      this.startTime()
    },
    prevQuestion() {
      if (this.index === 0) {
        uni.$u.toast('已经是第一题')
        return
      }
      this.index = Math.max(this.index -= 1, 0)
      uni.pageScrollTo({ scrollTop: 0, duration: 0 })
    },
  },
}
</script>

<style lang="scss" scoped>
.smart {
    min-height: 100vh;
    padding: 25rpx 30rpx 160rpx;
    .content {
        padding: 20rpx 0;
        border-bottom: 1rpx solid #e5e5e5;
        &:last-child {
        border-bottom: none;
        }
        &-title {
            display: flex;
            align-items: center;
            margin-bottom: 10rpx;
            justify-content: space-between;
            &__type {
                font-size: 30rpx;
                color: #333333;
                margin-right: 20rpx;
            }
            &__star {
                display: flex;
                align-items: center;
                .text {
                    font-size: 24rpx;
                    color: #333333;
                    margin-right: 10rpx;
                }
                .icon {
                    width: 18rpx;
                    height: 18rpx;
                    margin-right: 5rpx;
                }
            }
        }
    }
    .question-type {
      display: inline-flex;
      font-size: 24rpx;
      color: #ffba1d;
      padding: 4rpx 16rpx;
      background: #fff6e1;
      border-radius: 19rpx;
    }
    .prictice-option {
        font-size: 28rpx;
        color: #333333;
        background: #f9f9f9;
        border-radius: 16rpx;
        padding: 22rpx 28rpx;
        margin-bottom: 28rpx;
        &.active {
            background: #ffba1d;
            color: #ffffff;
        }
        &.wrong {
            background: #fff3f0;
            border: 1rpx solid #ff4d2b;
        }
        &.right {
            background: #edfaef;
            border: 1rpx solid #4bc25e;
        }
        &__index {
            margin-right: 20rpx;
        }
    }
    &-suffix {
        ::v-deep .u-upload {
            margin-top: 30rpx;
            &__wrap__preview__image {
                width: calc(100vw - 60rpx) !important;
                height: 300rpx !important;
                background: #f6f6f6;
                border-radius: 20rpx;
            }
            &__wrap__preview {
                position: relative;
                overflow: inherit;
            }
            &__deletable {
                position: absolute;
                top: -10rpx;
                right: -10rpx;
                width: 40rpx;
                height: 40rpx;
                border-radius: 50%;
                background: #BBBBBB;
                &__icon {
                position: static;
                .uicon-close {
                    font-size: 15px !important;
                }
                }
            }
        }
        &__upload {
            margin-top: 30rpx;
            width: calc(100vw - 60rpx);
            height: 300rpx;
            background: #f6f6f6;
            border-radius: 20rpx;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            .upload-icon {
                width: 88rpx;
                height: 79rpx;
                margin-bottom: 30rpx;
            }
            .upload-text {
                font-size: 24rpx;
                color: #bababa;
            }
        }
    }
    .footer {
        position: fixed;
        background: #fbfbfb;
        width: 100%;
        padding: 10rpx 30rpx;
        bottom: 0;
        left: 0;
    }
    .button {
        width: 200rpx;
        background: #fff6e1;
        border-radius: 32rpx;
        padding: 12rpx 20rpx;
        font-size: 30rpx;
        font-weight: 500;
        color: #ffba1d;
        display: flex;
        align-items: center;
        justify-content: center;
        &.step {
            background: #ffba1d;
            color: #fff;
        }
        &.first {
            opacity: 0.4;
        }
    }
    .content {
        display: flex;
        align-items: center;
        &.step {
            flex: 1;
            justify-content: space-between;
        }
    }

    .num {
        font-size: 28rpx;
        color: #939393;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
    }
    .comment-num {
        margin-left: 28rpx;
        color: #939393;
        position: static;
        font-size: 28rpx;
        color: #333333;
    }
}
</style>
