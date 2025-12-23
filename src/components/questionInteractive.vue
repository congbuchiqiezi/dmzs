<template>
  <view class="interactive" :class="{ answer: questionType !== 3 }">
    <slot name="prefix" :props="{ index, questionsNum, type: question.type || question.qtype }" />
    <QuestionRender :question="question">
      <template v-if="questionType !== 3" #option="{ props }">
        <view class="interactive-option" :class="{ active: (question[answerField] || '').includes(props.opIndex) }" @click="optionClick(props.opIndex)">
          <text class="interactive-option__index">
            {{ props.opIndex }}.
          </text><HtmlRender :content="props.option" />
        </view>
      </template>
    </QuestionRender>
    <view v-if="!isMark && questionType === 3" class="interactive-suffix">
      <view class="interactive-suffix__tips">
        请参考解析
      </view>
      <view class="interactive-suffix__list">
        <view v-for="(item, i) in judgeList" :key="i" class="list-item" :class="{ active: item.value === question.score }" @click="judgeClick(item.value)">
          <image class="list-item__icon" :src="item.icon" />
          <text class="list-item__label">
            {{ item.label }}
          </text>
        </view>
      </view>
      <u-upload :file-list="fileList" :max-count="1" preview-full-image @after-read="afterRead" @delete="deletePic">
        <view class="interactive-suffix__upload">
          <image class="upload-icon" src="../practicePages/static/photo.png" />
          <view class="upload-text">
            拍照上传答案
          </view>
        </view>
      </u-upload>
    </view>
    <slot name="suffix" :props="{ question }" />
    <view class="interactive-footer">
      <view class="content analysis">
        <view class="button" @click="showAnalysis">
          解析
        </view>
        <slot name="button" :props="{ question }" />
      </view>
      <view class="content step">
        <view v-if="index > 0" class="button step" @click="prevQuestion">
          上一题
        </view>
        <view class="button step" @click="nextQuestion">
          {{ index === questionsNum - 1 ? '提交' : '下一题' }}
        </view>
      </view>
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :round="popup.round" :closeable="popup.closeable" :overlay="popup.overlay" :close-on-click-overlay="popup.closeOnClickOverlay" :z-index="popup.zIndex" :overlay-style="{ bottom: popup.bottom, zIndex: popup.zIndex }" :custom-style="{ bottom: popup.bottom }" @close="popup.show = false">
      <template v-if="popup.type === 'analysis'">
        <view class="interactive-analysis">
          <scroll-view scroll-y="true" style="max-height: 60vh">
            <QuestionAnalysis :question="question" :is-answer="isAnswer" />
          </scroll-view>
        </view>
      </template>
      <template v-if="popup.type === 'answer'">
        <view class="interactive-answer">
          <view class="interactive-answer__title">
            答题卡
          </view>
          <view class="interactive-answer__name">
            {{ nodeName }}
          </view>
          <view class="interactive-answer__list">
            <view v-for="(item, index) in questionsNum" :key="index" class="list-item" :class="{ active: questions[index][answerField] || questions[index].score > -1 }" @click="questionClick(index)">
              {{ item }}
            </view>
          </view>
          <view class="interactive-answer__submit" @click="submit">
            提交
          </view>
        </view>
      </template>
    </u-popup>
  </view>
</template>

<script>
import htmlRender from './htmlRender.vue'
import questionRender from './questionRender.vue'
import questionAnalysis from './questionAnalysis.vue'
import { tellQuestionType } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { HtmlRender: htmlRender, QuestionRender: questionRender, QuestionAnalysis: questionAnalysis },
  props: {
    questions: {
      type: Array,
      required: true,
      default: () => [],
    },
    nodeName: {
      type: String,
      default: '',
    },
    isAnswer: {
      type: Boolean,
      default: true,
    },
    answerField: {
      type: String,
      default: 'answer',
    },
    isMark: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['submit'],
  data() {
    return {
      index: 0,
      judgeList: [
        {
          label: '我答对了',
          icon: require('../practicePages/static/right.png'),
          value: 1,
        },
        {
          label: '部分正确',
          icon: require('../practicePages/static/dimidiate.png'),
          value: 0.5,
        },
        {
          label: '我答错了',
          icon: require('../practicePages/static/error.png'),
          value: 0,
        },
      ],
      popup: {
        show: false,
        round: 20,
        mode: 'bottom',
        bottom: 0,
        closeable: true,
        overlay: true,
        closeOnClickOverlay: true,
        zIndex: 10075,
        type: 'analysis', // analysis 解析, answer 答题卡
      },
    }
  },
  computed: {
    questionsNum() {
      return this.questions.length
    },
    question() {
      return this.questions[this.index] || {}
    },
    questionType() {
      return tellQuestionType(this.question)
    },
    fileList() {
      const { file, [this.answerField]: answer } = this.question
      return (file && [file]) || (answer && [{ url: answer }]) || []
    },
  },
  watch: {
    questionsNum: {
      handler(val) {
        val && uni.setNavigationBarTitle({ title: `${this.index + 1}/${val}` })
      },
    },
    index: {
      handler(val) {
        uni.setNavigationBarTitle({ title: `${val + 1}/${this.questionsNum}` })
      },
    },
  },
  methods: {
    // 显示/关闭解析
    showAnalysis() {
      const { show, type } = this.popup
      if (show && type === 'analysis')
        return this.controlPopup({ show: false })
      this.controlPopup({ show: true, type: 'analysis', bottom: '135rpx', zIndex: 10 })
    },
    // 显示/关闭答题卡
    showAnswer() {
      const { show, type } = this.popup
      if (show && type === 'answer')
        return this.controlPopup({ show: false })
      this.controlPopup({ show: true, type: 'answer', bottom: 0, zIndex: 10075 })
    },
    // 控制弹窗
    controlPopup(params) {
      this.popup = { ...this.popup, ...params }
    },
    // 选项点击
    optionClick(option) {
      if (this.isMark)
        return
      const typeMap = {
        1: async () => {
          const { [this.answerField]: answer = '' } = this.question
          !answer.includes(option) && (this.$set(this.question, [this.answerField], option))
          await uni.$u.sleep(200)
          this.nextQuestion()
        },
        2: () => {
          const { [this.answerField]: answer } = this.question
          !answer && (this.$set(this.question, [this.answerField], ''))
          const newAnswer = this.question[this.answerField].split(',').filter(Boolean)
          const index = newAnswer.indexOf(option)
          if (index > -1) {
            newAnswer.splice(index, 1)
          }
          else {
            newAnswer.push(option)
          }
          this.question[this.answerField] = newAnswer.sort().join(',')
        },
      }
      typeMap[this.questionType]()
    },
    async afterRead(event) {
      this.$set(this.question, 'file', event.file)
    },
    deletePic() {
      this.question.file = ''
      this.question[this.answerField] = ''
    },
    // 下一题
    nextQuestion() {
      if (this.index !== this.questionsNum - 1) {
        this.index++
        return
      }
      return this.showAnswer()
    },
    // 上一题
    prevQuestion() {
      return this.index--
    },
    // 点击答题卡题号
    questionClick(index) {
      this.index = index
      this.showAnswer()
    },
    // 主观题点击
    judgeClick(value) {
      this.$set(this.question, 'score', value)
    },
    // 提交
    submit() {
      this.$emit('submit', this.questions)
    },
  },
}
</script>

<style lang="scss" scoped>
.interactive {
  min-height: 100vh;
  padding-bottom: 150rpx;
  &.answer {
    ::v-deep .kb-question__stem {
      .stem {
        margin-bottom: 40rpx;
      }
    }
  }
  &-option {
    font-size: 28rpx;
    color: #333333;
    background: #f9f9f9;
    border-radius: 16rpx;
    padding: 22rpx 28rpx;
    margin-bottom: 28rpx;
    &.active {
      background: #00C196;
      color: #ffffff;
    }
    &__index {
      margin-right: 20rpx;
    }
  }
  &-suffix {
    &__tips {
      font-size: 28rpx;
      color: #333333;
      margin-bottom: 18rpx;
    }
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
    ::v-deep .u-upload {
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
  &-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 135rpx;
    background: #fbfbfb;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 30rpx;
    z-index: 100;
    .button {
      background: #E9FFFA;
      border-radius: 32rpx;
      padding: 12rpx 20rpx;
      font-size: 30rpx;
      font-weight: 500;
      color: #00C196;
      display: flex;
      align-items: center;
      justify-content: center;
      &.step {
        flex: 1;
        background: #00C196;
        color: #fff;
        &:first-child {
          margin-right: 20rpx;
        }
      }
    }
    .content {
      display: flex;
      align-items: center;
      &.analysis {
        margin-right: 18rpx;
      }
      &.step {
        flex: 1;
        justify-content: flex-end;
      }
    }
  }
  &-answer {
    padding: 34rpx 30rpx 82rpx;
    &__title {
      font-size: 32rpx;
      font-weight: 500;
      color: #333333;
      text-align: center;
      margin-bottom: 30rpx;
    }
    &__name {
      font-size: 26rpx;
      color: #939393;
      margin: 0 0 70rpx 20rpx;
    }
    &__list {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      margin: 0 0 60rpx -80rpx;
      padding: 0 20rpx;
      .list-item {
        width: 64rpx;
        height: 64rpx;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 29rpx;
        font-weight: 500;
        color: #ffffff;
        background: #e6e6e6;
        margin: 0 0 30rpx 82rpx;
        &.active {
          background: #00C196;
        }
      }
    }
    &__submit {
      height: 72rpx;
      background: #00C196;
      border-radius: 36rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 30rpx;
      font-weight: 500;
      color: #ffffff;
    }
  }
  &-analysis {
    padding: 70rpx 60rpx;
  }
}
</style>
