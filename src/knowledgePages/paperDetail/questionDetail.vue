<template>
  <view class="question">
    <view v-if="questionDetail.id" class="question-content">
      <view class="question-content__title">
        题型：{{ questionDetail.type }}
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
            <image v-for="ix in questionDetail.difficulty" :key="`yellow${ix}`" class="icon" src="../static/paper/exam_score_star_yellow.png" />
            <image v-for="ix in 5 - questionDetail.difficulty" :key="`gray${ix}`" class="icon" src="../static/paper/exam_score_star_gray.png" />
          </view>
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
    <view v-if="questionList.length > 1" class="question-fixed">
      <view class="upper" :class="{ gray: index === 0 }" @click="upperClick">
        <view class="icon">
          <u-icon name="arrow-left" size="30rpx" color="#00C196" bold />
        </view>
        <view class="text">
          上一题
        </view>
      </view>
      <view class="index">
        {{ index + 1 }}/{{ questionList.length }}
      </view>
      <view class="next" :class="{ gray: index === questionList.length - 1 }" @click="nextClick">
        <view class="text">
          下一题
        </view>
        <view class="icon">
          <u-icon name="arrow-right" size="30rpx" color="#00C196" bold />
        </view>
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
      index: 0,
      questionList: [],
      questionDetail: {},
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
  onLoad(options) {
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('questionList', (data) => {
      this.index = data.index
      this.questionList = data.questionList
      this.getQuestionDetail()
    })
    if (options.id) {
      this.index = 0
      this.questionList = [options.id]
      this.getQuestionDetail()
    }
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
    async upperClick() {
      if (this.index === 0) {
        return uni.showToast({
          title: '已经是第一题了',
          icon: 'none',
        })
      }
      this.index -= 1
      await this.getQuestionDetail()
    },
    async nextClick() {
      if (this.index === this.questionList.length - 1) {
        return uni.showToast({
          title: '已经是最后一题了',
          icon: 'none',
        })
      }
      this.index += 1
      await this.getQuestionDetail()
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
          background: #00C196;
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
