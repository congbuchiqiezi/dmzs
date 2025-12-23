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
            <image v-for="ix in questionDetail.difficulty" :key="`yellow${ix}`" class="icon" src="../../knowledgePages/static/paper/exam_score_star_yellow.png" />
            <image v-for="ix in 5 - questionDetail.difficulty" :key="`gray${ix}`" class="icon" src="../../knowledgePages/static/paper/exam_score_star_gray.png" />
          </view>
          <template v-if="options.mark">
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
          </template>
        </view>
        <KbQuestionCore :question="questionDetail" />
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
            <FullVideo :video-list="videoList" />
          </view>
        </template>
        <template v-if="questionDetail.blocks.explanations && questionDetail.blocks.explanations.join('').length">
          <u-gap height="18rpx" bg-color="#f2f2f2" />
          <view class="question-content__item">
            <view class="title">
              解析
            </view>
            <view v-for="(item, index) in questionDetail.blocks && questionDetail.blocks.explanations" :key="index" class="item-render">
              <HtmlRender :content="item" />
            </view>
          </view>
        </template>
        <template v-if="questionDetail.blocks.solutions && questionDetail.blocks.solutions.join('').length">
          <u-gap height="18rpx" bg-color="#f2f2f2" />
          <view class="question-content__item">
            <view class="title">
              解答
            </view>
            <view v-for="(item, index) in questionDetail.blocks && questionDetail.blocks.solutions" :key="index" class="item-render">
              <HtmlRender :content="item" />
            </view>
          </view>
        </template>
        <template v-if="questionDetail.blocks.answers && questionDetail.blocks.answers.join('').length">
          <u-gap height="18rpx" bg-color="#f2f2f2" />
          <view class="question-content__item">
            <view class="title">
              答案
            </view>
            <view v-for="(item, index) in questionDetail.blocks && questionDetail.blocks.answers" :key="index" class="item-render">
              <HtmlRender v-if="!Array.isArray(item)" :content="item" />
              <view v-for="(ele, ix) in item" v-else :key="ix">
                <HtmlRender :content="ele" />
              </view>
            </view>
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<script>
import kbQuestionCore from '../../components/kbQuestionCore.vue'
import fullVideo from '../../components/fullVideo.vue'
import htmlRender from '../../components/htmlRender.vue'

export default {
  components: { KbQuestionCore: kbQuestionCore, FullVideo: fullVideo, HtmlRender: htmlRender },
  data() {
    return {
      questionDetail: {},
      options: {},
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
}
</style>
