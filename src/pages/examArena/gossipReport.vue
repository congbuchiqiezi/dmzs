<template>
  <view class="gossipReport">
    <u-sticky class="gossipReport-sticky" :custom-nav-height="0">
      <Tabs :list="briefList.papers || []" :current="currentSubjectIndex" :custom-inactive-style="inactiveStyle" @change="subjectClick" />
    </u-sticky>
    <view v-if="showContent" class="gossipReport-infoSection">
      <view class="image-box">
        <image src="../../static/examArena/gossipReport/exam_img_xiaoa.png" mode="" class="pattern" />
      </view>
      <view v-if="subjectID" class="text-content">
        本次考试，{{ reports.subjectName }}学科成绩优秀率为{{ reports.excellentRate }}，
        及格率为{{ reports.passRate }}
        <span v-if="reports.improveClassText">，其中 <span class="text-red">{{ reports.improveClassText }}</span>
          的整体成绩有所提升</span>。
      </view>
      <view v-if="!subjectID" class="text-content">
        本次考试，全科总成绩平均分
        <span class="text-red">{{ reports.improveClassText }}</span>
        的成绩有所提升。
      </view>
    </view>
    <view class="gossipReport-fractionSection">
      <view class="content-item">
        <view class="content-item-count">
          {{ reports.classHighestScore }}
        </view>
        <view class="content-item-count">
          班级最高分
        </view>
      </view>
      <view class="content-item">
        <view class="content-item-count">
          {{ reports.gradeHighestScore }}
        </view>
        <view class="content-item-count">
          年级最高分
        </view>
      </view>
    </view>
    <u-gap height="28rpx" bg-color="#f6f6f6" />
    <view class="gossipReport-scoreSection">
      <view class="title">
        成绩进步榜
      </view>
      <view v-if="rankList.length" class="list-content">
        <view class="thead">
          <view class="medal" />
          <view class="item">
            <span>姓名</span>
          </view>
          <view class="item">
            <span>班级</span>
          </view>
          <view v-if="showStar" class="item">
            <span>年级进步之星</span>
            <image src="../../static/examArena/gossipReport/wenhao.png" mode="" class="wenhao-image" @click="openPopup" />
          </view>
          <view v-else class="item">
            <span>年级进步</span>
          </view>
        </view>
        <view class="tbody">
          <view v-for="(item, index) in rankList" :key="index" class="tr">
            <view class="medal">
              <image v-if="index === 0" src="../../static/examArena/gossipReport/rank_icon_01.png" mode="" class="ltm_image" />
              <image v-else-if="index === 1" src="../../static/examArena/gossipReport/rank_icon_02.png" mode="" class="ltm_image" />
              <image v-else-if="index === 2" src="../../static/examArena/gossipReport/rank_icon_03.png" mode="" class="ltm_image" />
              <span v-else>
                <span v-if="index < 9">0{{ index + 1 }}</span>
                <span v-else>{{ index + 1 }}</span>
              </span>
            </view>
            <view class="td">
              {{ item.name }}
            </view>
            <view class="td">
              {{ item.className }}
            </view>
            <view v-if="showStar" class="td">
              <image src="../../static/examArena/gossipReport/star_selected.png" mode="" class="start" />
              <span style="margin-left: 10rpx;"> x {{ item.rankProgress }}</span>
            </view>
            <view v-else class="td">
              <span style="margin-left: 10rpx;"> {{ item.rankProgress }} 位</span>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="empty-text">
        没有匹配到同类型考试无法提供成绩进步榜
      </view>
    </view>
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" bg-color="transparent">
      <view class="wh-popup">
        <view class="wh-popup__content">
          <view class="title">
            年级进步之星
          </view>
          <view class="text">
            进步之星显示规则：每提升1个名次，则显示一颗星星。
          </view>
          <view class="btn" @click="closePopup">
            知道了
          </view>
        </view>
        <view class="wh-popup__bg">
          <view class="before" />
          <view class="after" />
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import ticket from './ticket.js'

export default {
  components: { Tabs: tabs },
  mixins: [ticket],
  data() {
    return {
      briefList: {},
      currentSubjectIndex: 0,
      inactiveStyle: {
        color: '#939393',
      },
      popup: {
        show: false,
        mode: 'center',
        overlay: true,
        style: '',
      },
      reports: {
        classHighestScore: 0,
        excellentRate: 0,
        gradeHighestScore: 0,
        improveClass: [],
        improveClassText: '',
        passRate: 0,
        subjectName: '',
      },
      subjectID: 0,
      showContent: true,
      rankList: [],
    }
  },
  async onLoad() {
    this.getBrief()
    this.getAllSubject()
  },
  computed: {
    showStar() {
      return this.config.rankType === 4
    },
  },
  methods: {
    /* 获取学科 */
    async getBrief() {
      const res = await uni.$http.get(`/v3/exam/${this.options.examId}/brief`)
      this.briefList = res.data
      this.briefList.papers.unshift({
        subject: '全科',
        paperId: 0,
      })
    },
    /* 获取全科数据 */
    getAllSubject() {
      this.subjectID = 0
      uni.$http.get(`/v3/exam/${this.options.examId}/gossip-reports/overview`).then((res) => {
        res.data.improveClass = res.data.improveClass.map((item) => {
          if (!item.includes('班')) {
            return `${item}班`
          }
          return item
        })
        res.data.improveClassText = res.data.improveClass.join('、')
        this.reports = res.data
        this.reports.excellentRate = `${Math.round(this.reports.excellentRate * 100)}%`
        this.reports.passRate = `${Math.round(this.reports.passRate * 100)}%`
        this.showContent = true
      }).catch(() => {
        this.reports = {
          classHighestScore: 0,
          excellentRate: 0,
          gradeHighestScore: 0,
          improveClass: [],
          improveClassText: '',
          passRate: 0,
          subjectName: '',
        }
        this.showContent = false
      }).finally(() => {
        this.getProgress()
      })
    },
    /* 获取单科数据 */
    getSingleSubject(item) {
      this.subjectID = item.paperId
      uni.$http.get(`/v3/exam/${this.options.examId}/papers/${item.paperId}/gossip-reports/overview`).then((res) => {
        res.data.improveClass = res.data.improveClass.map((item) => {
          if (!item.includes('班')) {
            return `${item}班`
          }
          return item
        })
        res.data.improveClassText = res.data.improveClass.join('、')
        res.data.subjectName = item.subject
        this.reports = res.data
        this.reports.excellentRate = `${Math.round(this.reports.excellentRate * 100)}%`
        this.reports.passRate = `${Math.round(this.reports.passRate * 100)}%`
        this.showContent = true
      }).catch(() => {
        this.reports = {
          classHighestScore: 0,
          excellentRate: 0,
          gradeHighestScore: 0,
          improveClass: [],
          improveClassText: '',
          passRate: 0,
          subjectName: '',
        }
        this.showContent = false
      }).finally(() => {
        this.getProgress(item)
      })
    },
    /* tab切换 */
    subjectClick(item) {
      if (item.paperId !== 0) {
        this.getSingleSubject(item)
      }
      else {
        this.getAllSubject()
      }
    },
    /* 获取成绩进步榜数据 */
    getProgress(item) {
      let url = ''
      const groupType = this.options.mode === '2' || this.options.mode === '3' ? 1 : 0
      if (item) {
        url = `/v3/exam/${this.options.examId}/papers/${item.paperId}/gossip-reports/progress-rank?groupType=${groupType}`
      }
      else {
        url = `/v3/exam/${this.options.examId}/gossip-reports/progress-rank?groupType=${groupType}`
      }
      uni.$http.get(url).then((res) => {
        this.rankList = res.data.rankList
      })
    },
    openPopup() {
      this.popup.show = true
    },
    closePopup() {
      this.popup.show = false
    },
  },
}
</script>

<style lang="scss" scoped>
  .gossipReport {
    min-height: 100vh;
    background-color: #ffffff;
    &-sticky {
        background-color: #fff !important;
        border-bottom: 1rpx solid #E6E6E6;
    }
    &-infoSection {
        width: 100%;
        min-height: 170rpx;
        display: flex;
        padding: 30rpx;
        .image-box {
            width: 150rpx;
            height: 109rpx;
            text-align: center;
            .pattern {
                width: 120rpx;
                height: 109rpx;
            }
        }
        .text-content {
            width: calc(100% - 150rpx);
            color: #838383;
            background-color: #f9f9f9;
            padding: 10rpx;
            font-size: 28rpx;
        }
        .text-red {
            color:#fc3d49;
        }
    }
    &-fractionSection {
        width: 100%;
        height: 170rpx;
        background-color: #ffffff;
        display: flex;
        align-items: center;
        .content-item {
            flex: 1;
            text-align: center;
            .content-item-count{
                color: #787878;
                font-size: 24rpx;
                margin: 20rpx 0;
            }
        }
    }
    &-scoreSection {
        width: 100%;
        padding: 20rpx;
        .title {
            font-size: 36rpx;
            font-weight: bold;
            color: #333333;
        }
        .empty-text {
            width: 100%;
            height: 300rpx;
            font-size: 32rpx;
            font-weight: bold;
            color: #333333;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .list-content {
            width: 100%;
            border: 2rpx solid #dedbdb;
            margin-top: 20rpx;
            border-radius: 10rpx;
            .thead {
                width: 100%;
                display: flex;
                background-color: #f9f9f9;
                .medal {
                    width: 100rpx;
                }
                .item {
                    font-size: 28rpx;
                    height: 70rpx;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: grey;
                    .wenhao-image{
                        width: 55rpx;
                        height: 55rpx;
                        display: inline-block;
                    }
                }
                .item:nth-child(2) {
                    width: 25%;
                    display: flex;
                    justify-content: flex-start;
                    padding-left: 20rpx
                }
                .item:nth-child(3) {
                    width: 25%;
                }
                .item:nth-child(4) {
                    width: calc(50% - 100rpx);
                }
            }
            .tbody {
                width: 100%;
                .tr {
                    width: 100%;
                    display: flex;
                    margin: 10rpx 0;
                    .medal {
                        width: 100rpx;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        .ltm_image {
                            width: 45rpx;
                            height: 45rpx;
                        }
                        span {
                            color: #838383;
                            font-size: 28rpx;
                        }
                    }
                    .td {
                        font-size: 28rpx;
                        height: 60rpx;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: #333;
                        .start {
                            width: 30rpx;
                            height: 30rpx;
                        }
                    }
                    .td:nth-child(2) {
                        width: 25%;
                        display: flex;
                        justify-content: flex-start;
                        padding-left: 20rpx
                    }
                    .td:nth-child(3) {
                        width: 25%;
                    }
                    .td:nth-child(4) {
                        width: calc(50% - 100rpx);
                    }
                }
            }
        }
    }
  }
  .wh-popup {
    position: relative;
    width: 600rpx;
    background: #ffffff;
    border-radius: 10rpx;
    &__content {
        position: relative;
        width: 100%;
        padding: 48rpx 40rpx 34rpx;
        z-index: 1;
        .title {
        font-size: 40rpx;
        font-weight: bold;
        color: #333333;
        text-align: center;
        margin-bottom: 28rpx;
        }
        .text{
        font-size: 32rpx;
        line-height: 40rpx;
        padding: 10rpx 10rpx 40rpx 10rpx;
        }
        .btn {
        width: 372rpx;
        height: 84rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
        font-weight: 500;
        color: #ffffff;
        background: linear-gradient(225deg,#ffc749, #ffba1d);
        border-radius: 106rpx;
        margin: 0 auto 12rpx;
        }
        .tips {
        font-size: 24rpx;
        color: #939393;
        text-align: center;
        }
        .close {
        position: absolute;
        right: 20rpx;
        top: 12rpx;
        padding: 20rpx;
        }
    }
    &__bg {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        border-radius: 60rpx;
        .before, .after {
        position: absolute;
        top: 0;
        height: 100%;
        opacity: 0.08;
        border-radius: 50%;
        filter: blur(100rpx);
        }
        .before {
        left: 0;
        width: 252rpx;
        background: #67fffe;
        }
        .after {
        right: 0;
        width: 302rpx;
        background: #ffba1d;
        }
    }
}
</style>
