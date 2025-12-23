<template>
  <QuestionAnalysis ref="comment" :options="options" :comment="true">
    <template #comment>
      <view class="comment">
        <view v-for="(item, index) in seletOption" :key="index" style="display: flex;align-items: center; margin-left: 40rpx" @click="toComment(item.score)">
          <image :src="item.icon" /> {{ item.text }}
        </view>
      </view>
    </template>
  </QuestionAnalysis>
</template>

<script>
import questionAnalysis from '../components/questionAnalysis.vue'
import { tellQuestionType } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { QuestionAnalysis: questionAnalysis },
  data() {
    return {
      questionField: 'questionObj',
      options: {},
      questions: [],
      seletOption: [
        { score: 1, text: '正确', icon: require('../static/practice/comment_right.png') },
        { score: 0.5, text: '半对', icon: require('../static/practice/comment_half_right.png') },
        { score: 0, text: '错误', icon: require('../static/practice/comment_wrong.png') },
      ],
    }
  },
  computed: {
    quesType() {
      return (ques) => {
        const { [this.questionField]: questionObj = { blocks: { types: [] }, type: '' } } = ques || {}
        return tellQuestionType({ blocks: questionObj.blocks, type: questionObj.type })
      }
    },
    filterQues() {
      return type => this.questions.filter((ques) => { return type.includes(this.quesType(ques)) })
    },
  },
  beforeMount() {
    const data = uni.getStorageSync('options')
    const { questions = [], practiceId = '' } = data[0] || {}
    this.questions = questions
    const selfeQues = this.questions.filter((ques) => {
      const { [this.questionField]: questionObj = { blocks: { types: [] }, type: '' } } = ques || {}
      return '3'.includes(tellQuestionType({ blocks: questionObj.blocks, type: questionObj.type }))
    })
    this.options = { questions: selfeQues, practiceId }
  },
  methods: {
    toComment(index) {
      this.$refs.comment.toComment(index)
    },
  },
}
</script>

<style lang="scss" scoped>
.comment {
    display: flex;
    justify-content: right;
    font-size: 30rpx;
    color: #333;
    image {
        width: 50rpx;
        height: 50rpx;
        margin-right: 10rpx;
    }
}
</style>
