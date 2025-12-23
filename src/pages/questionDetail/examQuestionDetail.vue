<template>
  <view class="question">
    <view v-if="questionDetail.qid" class="question-content">
      <view v-if="questionDetail.paperName" class="question-content__title">
        {{ questionDetail.paperName }}
      </view>
      <view v-else class="question-content__title">
        题型：{{ questionDetail.qtype }}
      </view>
      <view class="question-content__stem">
        <view class="title">
          <view class="title-type">
            题目
          </view>
          <view class="title-star">
            <text class="text">
              难度
            </text>
            <image v-for="ix in questionDetail.difficulty" :key="`yellow${ix}`" class="icon" src="../../knowledgePages/static/paper/exam_score_star_yellow.png" />
            <image v-for="ix in 5 - questionDetail.difficulty" :key="`gray${ix}`" class="icon" src="../../knowledgePages/static/paper/exam_score_star_gray.png" />
          </view>
          <template v-if="questionDetail.status">
            <view v-if="questionDetail.status === 2" class="mark mark-yellow" @click="updataStatus(questionDetail, 1)">
              <u-icon class="icon" name="checkmark-circle" size="28rpx" color="#FFBA1D" /><text class="text">
                已掌握
              </text>
            </view>
            <view v-else class="mark" @click="updataStatus(questionDetail, 2)">
              <text class="text">
                标记掌握
              </text>
            </view>
          </template>
        </view>
        <ExamQuestionCore :question="questionDetail" />
      </view>
      <view class="question-content-analysis">
        <template v-if="questionType === 3">
          <template v-if="questionDetail.myAnswerPics && questionDetail.myAnswerPics.length">
            <u-gap height="18rpx" bg-color="#f2f2f2" />
            <view class="question-content__item">
              <view class="title">
                我的作答
              </view>
              <view v-for="(item, index) in questionDetail.myAnswerPics" :key="index">
                <ImageRender :src="item" />
              </view>
            </view>
          </template>
          <template v-if="questionDetail.referAnswer && questionDetail.referAnswer.length">
            <u-gap height="18rpx" bg-color="#f2f2f2" />
            <view class="question-content__item">
              <view class="title">
                正确答案<view class="change" @click="nextAnswer">
                  <u-icon name="reload" size="30rpx" color="#ffba1d" />切换
                </view>
              </view>
              <ImageRender :src="questionDetail.referAnswer[current]" />
            </view>
          </template>
        </template>
        <view v-if="questionType !== 3" class="analysis-desc">
          <view v-if="questionDetail.myAnswer">
            你的答案：<text class="wrong" :class="{ right: questionDetail.myScore === 1 }">
              {{ questionDetail.myAnswer }}
            </text>
          </view>
          <view v-else>
            {{ questionDetail.paperName ? '' : '你未作答' }}
          </view>
          <view>
            {{ questionDetail.paperName ? '' : '，' }}正确答案：
            <text v-for="(ansItem, index) in questionDetail.answer" :key="index" class="right">
              <text v-if="!Array.isArray(ansItem)">
                {{ ansItem }}
              </text>
              <text v-else>
                {{ ansItem.join(',') }}
              </text>
            </text>
          </view>
        </view>

        <template v-if="questionDetail.knowledges && questionDetail.knowledges.join('').length">
          <u-gap height="18rpx" bg-color="#f2f2f2" />
          <view class="question-content__item">
            <view class="title">
              考点
            </view>
            <view class="knowledge-list">
              <view v-for="(item, index) in questionDetail.knowledges" :key="index" class="knowledge-list__item" @click="jumpCard(item.id)">
                {{ item.name }}
              </view>
            </view>
            <FullVideo :video-list="videoList" />
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script>
import examQuestionCore from '../../components/examQuestionCore.vue'
import fullVideo from '../../components/fullVideo.vue'
import imageRender from '../../components/imageRender.vue'
import { tellQuestionType } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { ExamQuestionCore: examQuestionCore, FullVideo: fullVideo, ImageRender: imageRender },
  data() {
    return {
      index: 0,
      questionDetail: {},
      current: 0,
    }
  },
  computed: {
    videoList() {
      const list = []
      const knowledges = this.questionDetail.knowledges || []
      knowledges.forEach((v) => {
        list.push(...(v.videos || []))
      })
      return list
    },
    questionType() {
      return tellQuestionType(this.questionDetail)
    },
  },
  async onLoad() {
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('questionDetail', (data) => {
      this.questionDetail = data.questionDetail
    })
  },
  methods: {
    jumpCard(id) {
      return uni.navigateTo({
        url: `/knowledgePages/paperDetail/knowledgeCard?id=${id}`,
      })
    },
    // 获取试题详情
    async getQuestionDetail() {
      const id = this.questionList[this.index]
      const res = await uni.$http.get(`/kb_api/v2/questions/${id}`)
      this.questionDetail = res.data || {}
    },
    // 标记掌握/取消
    async updataStatus(question, status) {
      question.status = status
      try {
        const params = { id: question.qid || question.id, status }
        await uni.$http.post('/v3/cuoti/question/mark', params, { custom: { loading: false } })
        const eventChannel = this.getOpenerEventChannel()
        eventChannel.emit('hiddenCuoti', { hidden: status })
      }
      catch (error) {
        uni.$u.toast(error.message || '操作失败')
        question.status = status === 1 ? 2 : 1
      }
    },
    nextAnswer() {
      this.current++
      if (this.current >= this.questionDetail.referAnswer.length) {
        this.current = 0
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.question {
  min-height: 100vh;
  &-content {
    padding-bottom: 110rpx;
    &__title {
      font-size: 26rpx;
      color: #333;
      padding: 20rpx 30rpx;
      border: 1rpx solid #e5e5e5;
      border-left: none;
      border-right: none;
      background: #f2f2f2;
    }
    &__stem {
      padding: 20rpx 30rpx;
      .title {
        display: flex;
        align-items: center;
        margin-bottom: 20rpx;
        &-type {
          font-size: 30rpx;
          color: #333333;
          margin-right: 20rpx;
        }
        &-star {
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
        .mark {
          display: flex;
          align-items: center;
          margin-left: auto;
          font-size: 24rpx;
          color: #333333;
          padding: 5rpx 10rpx;
          border-radius: 32px;
          background-color: #fff6e1;
          color: #ffba1d;
          .icon {
            margin-right: 8rpx;
          }
        }
      }
    }
    &__item {
      font-size: 28rpx;
      color: #333;
      padding: 20rpx 30rpx;
      line-height: 54rpx;
      .title {
        height: 80rpx;
        position: relative;
        color: #333333;
        font-size: 30rpx;
        padding-left: 20rpx;
        display: flex;
        align-items: center;
        justify-content: space-between;
        .change {
          display: flex;
          align-items: center;
          color: #ffba1d;
          font-weight: 400;
        }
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
      .knowledge-list {
        display: flex;
        flex-wrap: wrap;
        margin-bottom: 10rpx;
        &__item {
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1rpx solid #E6E6E6;
          border-radius: 30rpx;
          padding: 10rpx 20rpx;
          font-size: 26rpx;
          line-height: normal;
          color: #282423;
          margin: 0 20rpx 20rpx 0;
        }
      }
    }
  }
  &-fixed {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: fixed;
    bottom: 0;
    left: 0;
    padding: 30rpx;
    background: #ffffff;
    border-top: 1rpx solid #E6E6E6;
    border-bottom: 1rpx solid #E6E6E6;
    z-index: 100;
    .upper, .next {
      display: flex;
      align-items: center;
      justify-content: center;
      &.gray {
        filter: grayscale(100%);
      }
      .icon {
        width: 16rpx;
        height: 26rpx;
        margin-right: 10rpx;
      }
      .text {
        font-size: 28rpx;
        color: #939393;
      }
    }
    .next {
      .icon {
        margin-left: 10rpx;
        margin-right: 0;
      }
    }
    .index {
      font-size: 24rpx;
      color: #939393;
    }
  }
  .analysis-desc {
    font-size: 28rpx;
    color: #333333;
    display: flex;
    align-items: center;
    margin-bottom: 30rpx;
    padding: 20rpx 30rpx;
    .wrong {
      color: #ff4d2b;
    }
    .right {
      color: #4bc25e;
    }
  }
}
</style>
