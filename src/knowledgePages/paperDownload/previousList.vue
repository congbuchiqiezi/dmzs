<template>
  <view class="previous-list">
    <view class="tabs">
      <Tabs :list="questionTabs" key-name="name" @change="questionClick" />
    </view>
    <view class="questions-list">
      <template v-if="currentQuestions.length">
        <view v-for="(item, index) in currentQuestions" :key="index" class="questions-list__item" @click="getQuestion(item)">
          <view class="title">
            <image v-if="item.hasVideo" class="video" src="../static/paper/wrong_question_tag_video.png" />
            <view v-else />
            <view class="hard">
              <view class="text">
                难度
              </view>
              <view class="grade">
                <view class="progress" :style="{ width: `${item.difficulty * 100 / 5}%` }">
                  <view class="bar">
                    <image v-for="index in 5" :key="index" class="star" src="../static/paper/exam_score_star_yellow.png" />
                  </view>
                </view>
                <image v-for="index in 5" :key="index" class="star" src="../static/paper/exam_score_star_gray.png" />
              </view>
            </view>
          </view>
          <LoadImage :src="item.data_urls && item.data_urls[0] || ''" max-height="340rpx" />
        </view>
      </template>
      <Empty v-else margin-top="360rpx" />
    </view>
    <!-- <view class="previous-footer">
      <view class="download" @click="download">
        <image class="vip-icon" src="../static/paper/repository_icon_vip.png" />下载{{ currentTab === 'wrong' ? '易错题' : '全卷试题' }}
      </view>
    </view> -->
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import loadImage from '../../components/loadImage.vue'
import empty from '../../components/empty.vue'

export default {
  components: { Tabs: tabs, LoadImage: loadImage, Empty: empty },
  data() {
    return {
      options: {},
      questionList: [],
      currentTab: 'wrong',
    }
  },
  computed: {
    questionTabs() {
      return [{ name: `仅看易错题(${this.wrongQuestions.length})`, value: 'wrong' }, { name: `全卷试题(${this.allQuestions.length})`, value: 'all' }]
    },
    allQuestions() {
      return this.questionList || []
    },
    wrongQuestions() {
      return this.allQuestions.filter(v => v.type === 'aplus') || []
    },
    currentQuestions() {
      return this.currentTab === 'wrong' ? this.wrongQuestions : this.allQuestions
    },
  },
  onLoad(options) {
    this.options = options
    options.paperName && uni.setNavigationBarTitle({ title: options.paperName })
    this.getQuestionDetail()
  },
  methods: {
    async getQuestionDetail() {
      const res = await uni.$http.get(`/tiku_api_proxy/v1/papers?paper_id=${this.options.paperId}&fields_type=stem`)
      const { questions = [] } = res.data
      this.questionList = questions.map((v) => {
        v.hasVideo = v.knowledges.some(v => v.videos && v.videos.length)
        return v
      })
    },
    async getQuestion(item) {
      const res = await uni.$http.post('/tiku_api_proxy/v1/questions', { image_urls: [item.image_url] })
      const data = (res.data || []).map((v) => {
        return {
          qid: v.id,
          qtype: v.answer.type === 'standard' ? '选择题' : '主观题',
          difficulty: Math.round(item.difficulty),
          pics: v.data_urls,
          answer: v.answer.type === 'standard' ? v.answer.contents[0] : [],
          referAnswer: v.answer.type === 'excellent' ? v.answer.contents.map(v => v[0]) : [],
          knowledges: v.knowledges,
          source: 'exam',
          paperName: this.options.paperName,
        }
      })
      return uni.navigateTo({
        url: '/pages/questionDetail/examQuestionDetail',
        success: (res) => {
          res.eventChannel.emit('questionDetail', { questionDetail: data[0] })
        },
      })
    },
    questionClick(item) {
      this.currentTab = item.value
    },
    download() {
      return uni.showModal({
        title: '温馨提示',
        content: '请在好分宝家长端下载',
        showCancel: false,
        confirmText: '我知道了',
        confirmColor: '#ffba1d',
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.previous-list {
  .tabs {
    border-bottom: 1rpx solid #E6E6E6;
    ::v-deep .u-tabs__wrapper__nav__item {
      width: 50%;
    }
  }
  .questions-list {
    padding: 0 30rpx 100rpx;
    .questions-list__item {
      padding: 30rpx 0;
      border-bottom: 1rpx solid #E6E6E6;
      &:last-child {
        border-bottom: none;
      }
      .title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20rpx;
        .video {
          width: 58rpx;
          height: 28rpx;
          margin-left: 20rpx;
        }
        .hard {
          font-size: 22rpx;
          color: #8A7B76;
          display: flex;
          align-items: center;
          margin-left: 20rpx;
        }
        .text {
          margin-right: 10rpx;
        }
        .grade {
          position: relative;
          display: flex;
          align-items: center;
          .progress {
            position: absolute;
            left: 0;
            top: 0;
            width: 0;
            overflow: hidden;
            z-index: 1;
          }
          .bar {
            width: 110rpx;
            display: flex;
            align-items: center;
          }
          .star {
            width: 18rpx;
            height: 18rpx;
            margin-right: 5rpx;
          }
        }
      }
    }
  }
  .previous-footer {
    height: 90rpx;
    font-size: 32rpx;
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    z-index: 10;
    .download {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      background: #f7bf42;
    }
    .vip-icon {
      width: 34rpx;
      height: 30rpx;
      margin-right: 10rpx;
    }
  }
}
</style>
