<template>
  <view class="questions-analysis">
    <view class="questions-analysis__type">
      {{ question.type || question.qtype }}
    </view>
    <QuestionRender :question="question">
      <template v-if="questionType !== 3" #option="{ props }">
        <view class="analysis-option" :class="{ right: rightAnswerField[0].includes(props.opIndex), wrong: question.score !== 1 && (answerField || '').includes(props.opIndex) }">
          <text class="analysis-option__index">
            {{ props.opIndex }}.
          </text><HtmlRender :content="props.option" />
        </view>
      </template>
    </QuestionRender>
    <view v-if="questionType !== 3" class="analysis-desc">
      <view v-if="answerField">
        你的答案：<text class="wrong" :class="{ right: question.score === 1 }">
          {{ answerField }}
        </text>
      </view>
      <view v-else>
        你未作答
      </view>
      <view>
        ，正确答案：
        <text v-for="(ansItem, index) in rightAnswerField" :key="index" class="right">
          <text v-if="!Array.isArray(ansItem)">
            {{ ansItem }}
          </text>
          <text v-else>
            {{ ansItem.join(',') }}
          </text>
        </text>
      </view>
    </view>
    <view v-if="questionType === 3" class="analysis-suffix">
      <view class="analysis-suffix__list">
        <view v-for="(item, index) in judgeList" :key="index" class="list-item" :class="{ active: item.value === question.score }">
          <image class="list-item__icon" :src="item.icon" />
          <text class="list-item__label">
            {{ item.label }}
          </text>
        </view>
      </view>
      <view class="analysis-suffix__text">
        你的答案：
      </view>
      <view v-if="answerField" class="analysis-suffix__upload">
        <ImageRender :src="answerField" />
      </view>
    </view>
    <QuestionAnalysis :question="question" />
    <view class="analysis-footer">
      <view v-if="!cuotiType" class="content analysis">
        <view v-if="question._isErrorBook" class="button">
          <u-icon name="checkmark-circle" size="32rpx" color="#FFBA1D" /><text class="text">
            已添加
          </text>
        </view>
        <view v-else class="button" @click="addErrorBook">
          <u-icon name="plus-circle" size="32rpx" color="#FFBA1D" /><text class="text">
            加错题本
          </text>
        </view>
      </view>
      <view class="content step">
        <view v-if="current > 0" class="button step" @click="prevQuestion">
          上一题
        </view>
        <view class="button step" @click="nextQuestion">
          下一题
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import htmlRender from '../../components/htmlRender.vue'
import questionRender from '../../components/questionRender.vue'
import questionAnalysis from '../../components/questionAnalysis.vue'
import imageRender from '../../components/imageRender.vue'
import { tellQuestionType } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { HtmlRender: htmlRender, QuestionRender: questionRender, QuestionAnalysis: questionAnalysis, ImageRender: imageRender },
  data() {
    return {
      current: 0,
      subject: '',
      questions: [],
      judgeList: [
        {
          label: '我答对了',
          icon: require('../static/right.png'),
          value: 1,
        },
        {
          label: '部分正确',
          icon: require('../static/dimidiate.png'),
          value: 0.5,
        },
        {
          label: '我答错了',
          icon: require('../static/error.png'),
          value: 0,
        },
      ],
    }
  },
  computed: {
    question() {
      return this.questions[this.current] || {}
    },
    questionsNum() {
      return this.questions.length
    },
    questionType() {
      return tellQuestionType(this.question)
    },
    answerField() {
      const { myAnswer, answer } = this.question
      const answerMap = {
        exam: myAnswer,
        practice: this.cuotiType ? myAnswer : answer,
        recommend: this.cuotiType ? myAnswer : answer,
        pic: '',
      }
      return answerMap[this.question.source]
    },
    rightAnswerField() {
      const { answer, blocks = {} } = this.question
      const rightAnswerMap = {
        exam: [answer],
        practice: blocks.answers,
        recommend: blocks.answers,
        pic: '',
      }
      return rightAnswerMap[this.question.source]
    },
    cuotiType() {
      return this.options.type
    },
  },
  watch: {
    current: {
      handler(val) {
        uni.setNavigationBarTitle({ title: `${val + 1}/${this.questionsNum}` })
      },
    },
  },
  onLoad(options) {
    this.current = Math.max(+options.current || 0, 0)
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('questionsAnalysis', (data) => {
      const { questions, subject } = data
      this.questions = questions
      this.subject = subject
    })
    uni.setNavigationBarTitle({ title: `${this.current + 1}/${this.questionsNum}` })
  },
  methods: {
    async addErrorBook() {
      const { qqid, id: qid, type, qtype, knowledges } = this.question
      const params = {
        qid: qqid || qid,
        subject: this.subject,
        grade: getApp().globalData.grade,
        qtype: type || qtype,
        knowledges: knowledges.map((item) => {
          const { id, name, chance, score } = item
          return { id, name, chance, score }
        }),
      }
      try {
        await uni.$http.post('/v3/cuoti/practice', params)
        this.$set(this.question, '_isErrorBook', true)
        uni.$u.toast('添加成功')
      }
      catch {
        uni.$u.toast('添加失败')
      }
    },
    prevQuestion() {
      return this.current--
    },
    nextQuestion() {
      if (this.current !== this.questionsNum - 1) {
        return this.current++
      }
      return uni.$u.toast('已经是最后一题了')
    },
    imageClick(url) {
      return uni.previewImage({
        urls: [url],
      })
    },
  },
}
</script>

<style lang="scss" scoped>
  .questions-analysis {
    min-height: 100vh;
    padding: 30rpx 30rpx 150rpx;
    &__type {
      display: inline-flex;
      font-size: 24rpx;
      color: #ffba1d;
      padding: 4rpx 16rpx;
      background: #fff6e1;
      border-radius: 19rpx;
      margin-bottom: 20rpx;
    }
    .analysis-option {
      font-size: 28rpx;
      color: #333333;
      background: #f9f9f9;
      border-radius: 16rpx;
      padding: 22rpx 28rpx;
      margin-bottom: 28rpx;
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
    .analysis-desc {
      font-size: 28rpx;
      color: #333333;
      display: flex;
      align-items: center;
      margin-bottom: 30rpx;
      .wrong {
        color: #ff4d2b;
      }
      .right {
        color: #4bc25e;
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
            background: #ffba1d;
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
      &__text {
        font-size: 28rpx;
        color: #333333;
        margin-bottom: 20rpx;
      }
      &__upload {
        width: calc(100vw - 60rpx);
        height: 300rpx;
        border-radius: 20rpx;
        margin-bottom: 40rpx;
        overflow: hidden;
      }
    }
    ::v-deep .kb-analysis, .exam-analysis, .upload-analysis {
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
    .analysis-footer {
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
          flex: 1;
          background: #ffba1d;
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
          margin-right: 44rpx;
        }
        &.step {
          flex: 1;
          justify-content: flex-end;
        }
        .text {
          margin-left: 10rpx;
        }
      }
    }
  }
</style>
