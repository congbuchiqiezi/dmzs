<template>
  <view class="question">
    <view class="question-content">
      <view class="question-content__title">
        题型：{{ questionDetail.type || questionDetail.qtype }}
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
            <template v-for="v in masteryDegreeList.length">
              <image v-if="v <= questionDetail.difficulty" :key="`s_${v}`" class="icon" :src="starImg" />
              <image v-else :key="`d_${v}`" class="icon" :src="defaultStarImg" />
            </template>
          </view>
          <view v-if="questionDetail.status && questionDetail.status === 2" class="mark mark-yellow" @click="updataStatus(questionDetail, 1)">
            <u-icon class="icon" name="checkmark-circle" size="28rpx" color="#FFBA1D" /><text class="text">
              已掌握
            </text>
          </view>
          <view v-else class="mark" @click="updataStatus(questionDetail, 2)">
            <text class="text">
              标记掌握
            </text>
          </view>
        </view>
        <view class="core">
          <view class="core-detail">
            <view class="text">
              {{ questionDetail.time }}录入
            </view>
            <view class="text">
              导出：{{ questionDetail.exported }}次
            </view>
          </view>
          <UploadQuestionCore :question="questionDetail" />
        </view>
      </view>
      <view class="question-content-analysis">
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
          </view>
        </template>
        <template v-if="questionDetail.myAnswer || (questionDetail.myAnswerPics && questionDetail.myAnswerPics.length)">
          <u-gap height="18rpx" bg-color="#f2f2f2" />
          <view class="question-content__item">
            <view class="title">
              解答
            </view>
            <view class="answer">
              <view class="answer-text">
                {{ questionDetail.myAnswer }}
              </view>
              <ImageRender v-for="(item, index) in questionDetail.myAnswerPics" :key="index" :src="item" :preview-img="$attrs['preview-img']" />
            </view>
          </view>
        </template>
        <template v-if="questionDetail.answerStep || (questionDetail.answerStepPics && questionDetail.answerStepPics.length)">
          <u-gap height="18rpx" bg-color="#f2f2f2" />
          <view class="question-content__item">
            <view class="title">
              答案
            </view>
            <view class="answer">
              <view class="answer-text">
                {{ questionDetail.answerStep }}
              </view>
              <ImageRender v-for="(item, index) in questionDetail.answerStepPics" :key="index" :src="item" :preview-img="$attrs['preview-img']" />
            </view>
          </view>
        </template>
        <view class="detail">
          <view class="detail-item">
            <view class="title">
              难度
            </view>
            <view class="content">
              {{ questionDetail.mastery }}
            </view>
          </view>
          <view class="detail-item">
            <view class="title">
              题型
            </view>
            <view class="content">
              {{ questionDetail.qtype }}
            </view>
          </view>
          <view class="detail-item">
            <view class="title">
              错题来源
            </view>
            <view class="content">
              {{ questionDetail.from }}
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import uploadQuestionCore from '../../components/uploadQuestionCore.vue'
import imageRender from '../../components/imageRender.vue'
import { MasteryDegree } from '../../questionPages/constants/enum'

export default {
  components: { UploadQuestionCore: uploadQuestionCore, ImageRender: imageRender },
  data() {
    return {
      questionDetail: {},
      options: {},
      starImg: require('../../knowledgePages/static/paper/exam_score_star_yellow.png'),
      defaultStarImg: require('../../knowledgePages/static/paper/exam_score_star_gray.png'),
      masteryDegreeList: MasteryDegree, // 几个星星对应的文本枚举
    }
  },
  async onLoad(options) {
    this.options = options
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
    // 标记掌握/取消
    async updataStatus(question, status) {
      question.status = status
      try {
        const params = { id: question.qid, status }
        await uni.$http.post('/v3/cuoti/question/mark', params, { custom: { loading: false } })
        const eventChannel = this.getOpenerEventChannel()
        eventChannel.emit('hiddenCuoti', { hidden: status })
      }
      catch (error) {
        uni.$u.toast(error.message || '操作失败')
        question.status = status === 1 ? 2 : 1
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
        margin: 0 -30rpx 30rpx 0;
        display: flex;
        align-items: center;
        border-bottom: 1rpx solid #e5e5e5;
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
      .item-render {
        overflow-x: scroll;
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
          margin: 0 20rpx 20rpx 0;
        }
      }
    }
  }
  .core {
    &-detail {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .text {
      font-size: 26rpx;
      line-height: normal;
      color: #282423;
    }
  }
  .detail {
    display: flex;
    justify-content: space-around;
    padding: 0 40rpx;
    &-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      .title {
        font-size: 26rpx;
        line-height: normal;
        color: #282423;
        margin-bottom: 10rpx;
      }
      .content {
        font-size: 26rpx;
        line-height: normal;
        color: #ffba1d;
        background-color: #fff6e1;
        border-radius: 32rpx;
        padding: 5rpx 10rpx;
        min-width: 160rpx;
        text-align: center;
      }
    }
  }
}
</style>
