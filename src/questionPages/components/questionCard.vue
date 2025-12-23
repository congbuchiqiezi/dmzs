<template>
  <view v-if="!detail.hidden" class="subject-wrong-list">
    <!-- 用户提交的原题 -->
    <view class="question-submit" @click="detailClick">
      <!-- 提交的信息 -->
      <view class="question-submit-header">
        <view class="header-left">
          <template v-if="pageType === 1">
            <image v-if="detail.checked" class="header-image-check" :src="circleImg" />
            <image v-else class="header-image-check" :src="defaultsCircleImg" />
          </template>
          <span>难度</span>
          <view class="header-star">
            <template v-for="v in masteryDegreeList.length">
              <image v-if="v <= detail.difficulty" :key="`star-${v}`" class="header-image-star" :src="starImg" />
              <image v-else :key="`default-star-${v}`" class="header-image-star" :src="defaultStarImg" />
            </template>
          </view>
          <view v-if="videoTag" class="header-video">
            {{ videoTag }}
          </view>
        </view>
        <view class="header-right">
          <span class="header-right__item">{{ detail.source && sourceType[detail.source].name }}</span>
          <image class="header-right__icon" :src="detail.source && sourceType[detail.source].icon" />
        </view>
      </view>
      <!-- 提交的题目 -->
      <view class="question-submit-detail">
        <QuestionRender :question="detail" :preview-img="false" />
      </view>
      <!-- 提交的标签 -->
      <view class="question-submit-tag">
        <view v-if="detail.source === 'pic' && detail.from" class="tag">
          {{ detail.from }}
        </view>
        <view v-if="detail.source === 'exam' && detail.examName" class="examName">
          {{ detail.examName }}
        </view>
        <view v-if="showRecommend && (detail.source !== 'exam' || detail.pointid)" class="tag-right" @click.stop="handleRecommend">
          举一反三
          <image class="icon" :class="{ rotate: detail.extend }" src="../static/white_icon_down.png" />
        </view>
      </view>
      <!-- 提交的知识点 -->
      <view class="question-submit-knowledge">
        <view class="knowledge-point">
          知识点：{{ formatKnowledges(detail.knowledges) }}
        </view>
        <view v-if="showSetKnowledgePoint" class="set-knowledge-point-bg">
          <view class="set-knowledge-point" @click.stop="setKnowledgePoint(detail)">
            请设置知识点，系统为你推荐相似题
          </view>
        </view>
      </view>
    </view>
    <!-- 推荐题 -->
    <view v-if="detail.questions && detail.extend" class="reco-question-list">
      <view v-for="(question, idx) in detail.questions" :key="question.id" class="reco-question-content" @click="recDetailClick(question)">
        <view class="reco-question-index">
          <view class="reco-question-index-icon" />
          <view class="reco-question-index-text">
            {{ getQuestionIndex(idx) }}
          </view>
        </view>
        <view class="reco-question-header">
          <view class="header-left">
            <template v-if="pageType === 1">
              <image v-if="question.checked" class="header-image-check" :src="circleImg" />
              <image v-else class="header-image-check" :src="defaultsCircleImg" />
            </template>
            <span>难度</span>
            <view class="header-star">
              <template v-for="v in masteryDegreeList.length">
                <image v-if="v <= question.difficulty" :key="v" class="header-image-star" :src="starImg" />
                <image v-else :key="`default-star-${v}`" class="header-image-star" :src="defaultStarImg" />
              </template>
            </view>
          </view>
          <view v-if="question.elite && question.elite === 1" class="header-right">
            精品题
          </view>
        </view>
        <view class="reco-question-detail">
          <KbQuestionCore class="content-kbQuestionCore" :question="question" />
        </view>
        <view class="reco-question-answer" @click.stop="watchAnswer(question)">
          {{ '答案与解析 >' }}
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import kbQuestionCore from '../../components/kbQuestionCore.vue'
import questionRender from '../../components/questionRender.vue'
import { MasteryDegree } from '../constants/enum'
import { isHFSApp, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { QuestionRender: questionRender, KbQuestionCore: kbQuestionCore },
  props: {
    // 当前题详情
    detail: {
      type: Object,
      default: () => {},
    },
    // 全部题
    questions: {
      type: Array,
      default: () => [],
    },
    index: {
      type: Number,
      default: 0,
    },
    pageType: {
      type: Number,
      default: 0,
    },
    hiddenStatus: {
      type: Number,
      default: 2,
    },
    showRecommend: {
      type: Boolean,
      default: true,
    },
  },
  emits: ['checkChange'],
  data() {
    return {
      starImg: require('../static/p_star.png'),
      defaultStarImg: require('../static/default_star.png'),
      circleImg: require('../static/p_circle.png'),
      defaultsCircleImg: require('../static/default_circle.png'),
      masteryDegreeList: MasteryDegree, // 几个星星对应的文本枚举
      sourceType: {
        pic: {
          name: '拍照录题',
          icon: require('../static/camera.png'),
        },
        practice: {
          name: '练习错题',
          icon: require('../static/practice.png'),
        },
        exam: {
          name: '考试错题',
          icon: require('../static/exam.png'),
        },
        recommend: {
          name: '推荐错题',
          icon: require('../static/practice.png'),
        },
      },
    }
  },
  computed: {
    videoTag() {
      const { knowledges = [] } = this.detail
      if (knowledges && knowledges.length) {
        const flag = knowledges.some(item => item.videos && item.videos.length)
        if (flag)
          return '视频'
      }
      return ''
    },
    showSetKnowledgePoint() {
      const detail = this.detail
      return (detail.source === 'pic' && (!detail.knowledges || (detail.knowledges && detail.knowledges.length === 0))) && detail.extend
    },
  },
  mounted() {
    window.removeCuotiCollect = this.delete
    window.updateCuotiKnowledges = this.updateCuotiKnowledges
  },
  methods: {
    updateCuotiKnowledges(knowledges, id) {
      const points = JSON.parse(knowledges)
      const index = this.questions.findIndex(item => item.qid === id)
      if (index > -1) {
        this.$set(this.questions[index], 'knowledges', points)
        this.$set(this.questions[index], 'extend', false)
      }
    },
    delete(id) {
      const index = this.questions.findIndex(item => item.qid === id)
      if (index > -1) {
        // eslint-disable-next-line vue/no-mutating-props
        this.questions.splice(index, 1)
      }
    },
    detailClick() {
      this.pageType === 1 ? this.handleCheck() : this.handleDetail()
    },
    recDetailClick(question) {
      this.pageType === 1 ? this.handleCheckQuestion(question) : this.watchAnswer(question)
    },
    // 跳转到错题详情
    handleDetail() {
      const { source = '' } = this.detail
      const eventMap = {
        pic: { fn: isHFSApp() ? this.handlePic : this.handleQuestionDetail, url: '/pages/questionDetail/uploadQuestionDetail' },
        exam: { fn: this.handleQuestionDetail, url: '/pages/questionDetail/examQuestionDetail' },
        practice: { fn: this.handleQuestionDetail, url: '/pages/questionDetail/kbQuestionDetail?mark=true' },
      }
      const currentEvent = eventMap[source]
      currentEvent && currentEvent.fn(currentEvent.url)
    },
    // 拍照错题
    handlePic() {
      const params = JSON.stringify({ mode: 2, target: 43, data: { tabIndex: 0, content: JSON.stringify([this.questions[this.index]]) } })
      nativeBridge.callHandler('adJump', params)
    },
    // 考试错题/练习错题
    handleQuestionDetail(url) {
      uni.navigateTo({
        url,
        events: {
          hiddenCuoti: (data) => {
            this.$set(this.detail, 'hidden', data.hidden === this.hiddenStatus)
          },
        },
        success: (res) => {
          res.eventChannel.emit('questionDetail', { questionDetail: this.detail })
        },
      })
    },
    // 查看答案和解析(推荐题)
    watchAnswer(question) {
      uni.navigateTo({
        url: '/pages/questionDetail/kbQuestionDetail',
        success: (res) => {
          res.eventChannel.emit('questionDetail', { questionDetail: question })
        },
      })
    },
    // 设置知识点
    // setKnowledgePoint(detail) {
    //   if (!isHFSApp()) {
    //     return uni.showToast({ title: '请前往APP端设置知识点', icon: 'none' })
    //   }
    //   const params = JSON.stringify({ mode: 2, target: 45, data: { data: JSON.stringify(detail) } })
    //   nativeBridge.callHandler('adJump', params)
    // },
    setKnowledgePoint() {},
    // 复选框
    handleCheck() {
      // eslint-disable-next-line vue/no-mutating-props
      this.detail.checked = !this.detail.checked
      this.$emit('checkChange')
    },
    // 获取题号
    getQuestionIndex(index) {
      const questionMap = ['推荐题一', '推荐题二', '推荐题三']
      return questionMap[index] || '推荐题'
    },
    formatKnowledges(val) {
      if (val && val.length > 0) {
        return val.map(item => item.name).join('、')
      }
      else {
        return '无'
      }
    },
    // 单选推荐题
    handleCheckQuestion(question) {
      question.checked = !question.checked
      this.$emit('checkChange')
    },
    handleRecommend() {
      const { source, reco_questions: recoQuestions = [] } = this.detail
      if (source === 'exam') {
        this.getSimilarPointid()
      }
      else if ((source === 'practice' || source === 'recommend') && recoQuestions.length) {
        this.getSimilarQuestions(this.detail, recoQuestions.slice(0, 3))
      }
      else {
        this.getSimilarQuestionId()
      }
    },
    // 根据pointid获取相似题
    async getSimilarPointid() {
      const { paperId, subject, grade, pointid } = this.detail
      const params = { paperId, subject, grade, pointIds: [pointid] }
      const res = await uni.$http.post('/v3/cuoti/reco_ques', params)
      const data = res.data
      data.forEach((v) => {
        const knowledges = v.blocks.knowledges
        knowledges.forEach((knowledgesItem) => {
          knowledgesItem.forEach((item) => {
            item.id === knowledgesItem.id && (item.videos = knowledgesItem.videos)
          })
        })
      })
      this.setDetailQuestionsData(data)
    },
    // 获取相似题ID
    async getSimilarQuestionId() {
      const detail = this.detail
      if (!detail.knowledges || (detail.knowledges && detail.knowledges.length === 0)) {
        this.$set(detail, 'extend', !detail.extend)
        return
      }
      if (detail.questions && detail.questions.length > 0) {
        this.$set(detail, 'extend', !detail.extend)
        return
      }
      const knowledges = detail.knowledges.map(v => v.id)
      const params = {
        subject: detail.subject,
        period: detail.period,
        grade: detail.grade,
        text: detail.ocrResult || '',
        ques_type: detail.qtype,
        difficulty: 0.5,
        ai_elite: 1,
        knowledges,
      }
      const res = await uni.$http.post('/v3/cuoti/nosam_recom_sim_ques', params)
      const data = res.data
      let questions = data.reco_elite_qs || []
      if (questions.length === 0) {
        questions = data.reco_sim_questions
      }
      if (questions.length === 0) {
        questions = data.know_tree_recall
      }
      if (questions.length === 0) {
        uni.showToast({ title: '暂无推荐题～', icon: 'none' })
      }
      else {
        this.getSimilarQuestions(detail, questions)
      }
    },
    // 获取相似题
    async getSimilarQuestions(detail, questions) {
      const ids = questions.map(v => v.id ? v.id : v)
      const params = { question_ids: ids.splice(0, 3), fields_type: 'full', device: 'pc' }
      const res = await uni.$http.post('/v3/cuoti/questions?mobile_ready=true', params)
      const data = res.data
      this.setDetailQuestionsData(data)
    },
    // 设置推荐题数据
    setDetailQuestionsData(questions) {
      const detail = this.detail
      this.$set(detail, 'questions', questions || [])
      detail.questions.forEach((v) => {
        this.$set(v, 'checked', false)
      })
      if (detail.questions.length === 0) {
        uni.showToast({ title: '暂无推荐题～', icon: 'none' })
      }
      else {
        detail.extend = !detail.extend
        this.isAllCheck = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.subject-wrong-list {
  width: 100%;
  padding: 28rpx 20rpx 34rpx 20rpx;
  margin-bottom: 25rpx;
  background-color: #fff;
  border-radius: 16rpx;

  .header-left {
    display: flex;
    align-items: center;

    .header-image-check {
      width: 28rpx;
      height: 28rpx;
      margin-right: 12rpx;
    }

    span {
      margin-right: 20rpx;
      font-size: 29rpx;
      color: #333;
    }

    .header-star {
      display: flex;
      margin-right: 6rpx;

      .header-image-star {
        width: 24rpx;
        height: 24rpx;
        margin-right: 6rpx;
        :last-child {
          margin-right: 0;
        }
      }
    }
    .header-video {
      padding: 0 10rpx;
      font-size: 25rpx;
      color: #00C196;
      background: #F0FFFC;
      border-radius: 10rpx;
    }
  }

  .question-submit-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;

    .header-right {
      display: flex;
      align-items: center;
      font-size: 25rpx;
      color: #939393;
      &__item {
        margin-right: 10rpx;
      }
      &__icon {
        width: 25rpx;
        height: 23rpx;
      }
    }
  }
  .question-submit-detail {
    width: 100%;
    margin-bottom: 31rpx;
    overflow: hidden;
    min-height: 50rpx;
    max-height: 220rpx;
    border-radius: 10rpx;
  }

  .question-submit-tag {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18rpx;

    .tag {
      padding: 4rpx 20rpx;
      font-size: 25rpx;
      color: #00C196;
      background-color: #fef7e4;
      border-radius: 27rpx;
    }

    .examName {
      font-size: 25rpx;
      color: #939393;
      width: 65%;
      text-overflow: ellipsis;
      overflow: hidden;
      white-space: nowrap;
    }

    .tag-right {
      padding: 4rpx 18rpx;
      display: flex;
      align-items: center;
      font-size: 25rpx;
      color: #ffffff;
      background: #00C196;
      border-radius: 27rpx;
      margin-left: auto;

      .icon {
        width: 15rpx;
        height: 8rpx;
        margin-left: 10rpx;
      }
      .rotate {
        transform: rotate(180deg);
      }
    }
  }

  .question-submit-knowledge {
    .knowledge-point {
      width: 100%;
      padding: 8rpx 22rpx;
      font-size: 27rpx;
      color: #939393;
      background: #f6f6f6;
      border-radius: 27rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .set-knowledge-point-bg {
      display: flex;
      justify-content: center;
    }

    .set-knowledge-point {
      padding: 18rpx 30rpx;
      margin: 30rpx 0 14rpx;
      font-size: 26rpx;
      color: #00C196;
      border: 1rpx dashed #00C196;
      border-radius: 36rpx;
    }
  }

  .reco-question-list {
    padding: 0 10rpx;
  }

  .reco-question-content {
    padding-top: 22rpx;
    border-bottom: 1rpx solid #e6e6e6;

    &:last-child {
      border-bottom: none;

      .reco-question-answer {
        padding-bottom: 0;
      }
    }
  }

  .reco-question-index {
    display: flex;
    align-items: center;

    &-icon {
      height: 24rpx;
      width: 6rpx;
      margin-right: 12rpx;
      border-radius: 3rpx;
      background: #00C196;
    }

    &-index {
      font-size: 28rpx;
      color: #333;
      font-weight: 500;
    }
    &-text {
      font-size: 28rpx;
      color: #333;
    }
  }

  .reco-question-header {
    display: flex;
    justify-content: space-between;
    margin: 10rpx 0 12rpx 20rpx;

    .header-right {
      height: 40rpx;
      padding: 0 20rpx;
      font-size: 24rpx;
      line-height: 40rpx;
      text-align: center;
      color: #00C196;
      background: #F0FFFC;
      border-radius: 20rpx;
    }
  }

  .reco-question-detail {
    padding: 0 0 24rpx 20rpx;
  }

  .reco-question-answer {
    display: flex;
    justify-content: flex-end;
    padding: 24rpx 0 20rpx;
    color: #00C196;
    font-size: 28rpx;
  }
}
</style>
