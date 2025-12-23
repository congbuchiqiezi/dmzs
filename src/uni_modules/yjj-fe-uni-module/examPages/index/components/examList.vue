<template>
  <view class="exam-list">
    <view class="exam-list__detail">
      <view v-if="Object.keys(examItem).length">
        <view class="exam-list__header">
          <view class="info">
            <view class="info-title one-txt-cut">
              {{ $u.timeFormat(examItem.time, 'yyyymmdd') }}{{ examItem.grade || '' }}{{ tagMap[examItem.type] }}考试
            </view>
            <view class="info-replace flex-row-center" @click.stop="examChange">
              <image class="info-replace__icon" :src="`${resourceUrl}replace.png`" />切换考试
            </view>
          </view>
        </view>
        <view class="exam-list__content">
          <!-- 全屏蔽 -->
          <image v-if="config._score === 1 && config._scoreSingle === 1 && config._classRank === 1 && config._gradeRank === 1" class="hidden" :src="`${resourceUrl}hidden_all.png`" mode="widthFix" />
          <template v-else>
            <view class="result">
              <!-- 总成绩 -->
              <view class="result-chart">
                <image v-if="config._score === 1 && config._scoreSingle === 1" class="result-chart__hidden" :src="`${resourceUrl}hidden_score_icon.png`" mode="widthFix" />
                <view class="result-chart__title">
                  总分数
                  <view v-if="examItem.mode === 2" class="gray">
                    ({{ examItem.groupName }})
                  </view>
                  <view v-if="examItem.mode === 3 || examItem.mode === 4" class="gray">
                    {{ config.scoreType === 3 ? '(新高考)' : `(新高考 原始${examItem.scoreBeforeGrading}/${examItem.manfenBeforeGrading})` }}
                  </view>
                </view>
                <view class="result-chart__info">
                  <!-- 等级 -->
                  <template v-if="config.scoreType === 3">
                    <view class="rank">
                      <view class="rank-value">
                        {{ examItem.score }}
                      </view>
                      <view class="rank-content">
                        <image class="rank-content__question" :src="`${resourceUrl}question.png`" @click.stop="showLevel" />
                        <view v-if="examItem.star > 0" class="star">
                          <view class="star-progress" :style="{ width: `${(examItem.star / 5) * 100}%` }">
                            <view class="bar">
                              <image v-for="index in 5" :key="index" class="star-icon" :src="`${resourceUrl}star_active.png`" />
                            </view>
                          </view>
                          <image v-for="index in 5" :key="index" class="star-icon" :src="`${resourceUrl}star.png`" />
                        </view>
                      </view>
                    </view>
                  </template>
                  <!-- 分数 -->
                  <template v-else>
                    <view class="score">
                      <view class="score-all">
                        <text class="active">
                          {{ examItem.score }}
                        </text>/{{ examItem.manfen }}
                      </view>
                      <view class="score-progress">
                        <u-line-progress active-color="#00C196" inactive-color="#D7FFF6" :show-text="false" :percentage="radio" height="8rpx" />
                      </view>
                    </view>
                  </template>
                  <!-- 分割线 -->
                  <view v-if="config._score !== 1 || config._scoreSingle !== 1" class="line" />
                  <!-- 班级排名、年级排名、考试勋章 -->
                  <view class="ranking">
                    <image v-if="config._classRank === 1 && config._gradeRank === 1" class="ranking-rank" :src="`${resourceUrl}hidden_rank_icon.png`" mode="widthFix" />
                    <template v-else>
                      <view v-if="config._classRank === 2" class="ranking-item" @click.stop="showPart">
                        <view class="ranking-item__score">
                          <image v-if="config.rankType === 4" class="question" :src="`${resourceUrl}question.png`" />
                          {{ examItem.classRank }}{{ examItem.classStuNum ? `/${examItem.classStuNum}人` : '' }}
                        </view>
                        <view v-if="config.rankType === 2 || config.rankType === 5">
                          班级排名
                        </view>
                        <view v-if="config.rankType === 3 || config.rankType === 6">
                          班级击败率
                        </view>
                        <view v-if="config.rankType === 4">
                          班级等第
                        </view>
                      </view>
                      <view v-if="config._gradeRank === 2" class="ranking-item ranking-grade" @click.stop="showPart">
                        <view class="ranking-item__score">
                          <image v-if="config.rankType === 4 && config.classRank !== 2" class="question" :src="`${resourceUrl}question.png`" />
                          {{ examItem.gradeRank }}{{ examItem.gradeStuNum ? `/${examItem.gradeStuNum}人` : '' }}
                        </view>
                        <view v-if="config.rankType === 2 || config.rankType === 5">
                          年级排名
                        </view>
                        <view v-if="config.rankType === 3 || config.rankType === 6">
                          年级击败率
                        </view>
                        <view v-if="config.rankType === 4">
                          年级等第
                        </view>
                      </view>
                      <view v-if="visible" class="ranking-item ranking-medal" @click.stop="jumpAppraise">
                        <view class="ranking-item__medals">
                          <image v-if="scoreBadge[examItem.scoreMedal]" class="icon" :src="scoreBadge[examItem.scoreMedal]" />
                          <image v-if="scoreBadge[examItem.progressMedal]" class="icon" :src="progressiveBadge[examItem.progressMedal]" />
                        </view>
                        <view class="ranking-item__name">
                          考试勋章<u-icon name="arrow-right" bold size="18rpx" color="#939393" />
                        </view>
                      </view>
                      <view v-if="showVip && !visible" class="ranking-item ranking-medal">
                        <image class="ranking-item__vip" :src="`${resourceUrl}medal_vip.png`" mode="widthFix" />
                        <view class="ranking-item__name">
                          考试勋章
                        </view>
                      </view>
                    </template>
                  </view>
                </view>
              </view>
            </view>
            <!-- 展示排名提醒 -->
            <view v-if="config.scoreType === 3 && (config.score === 2 || config.scoreSingle === 2) && isShowRemind" class="notice" @click.stop="showRemind">
              <u-icon class="notice-left" name="volume-fill" :bold="true" color="#939393" size="24rpx" />
              <view class="notice-content">
                <view class="notice-content__text">
                  <view class="message">
                    {{ remindText }}
                  </view>
                  <view class="message">
                    {{ remindText }}
                  </view>
                </view>
              </view>
              <view class="notice-right" @click.stop="closeRemind">
                <u-icon name="close" :bold="true" color="#333333" size="22rpx" />
              </view>
            </view>
            <!-- 科目 -->
            <image v-if="config._score === 1 && config._scoreSingle === 1" class="hidden" :src="`${resourceUrl}hidden_score.png`" mode="widthFix" />
            <view v-else class="subject">
              <view class="subject-score">
                <view v-for="(it, ix) in scoreList" :key="ix" class="subject-score__list">
                  <view v-for="(sub, subIndex) in it" :key="subIndex" class="subject-item">
                    <view class="subject-item__title">
                      <view class="one-txt-cut">
                        {{ sub.subject }}
                      </view><image v-if="visible && subjectWeakAdvantage[sub.weakAdvantageStatus]" class="tag" :src="resourceUrl + subjectWeakAdvantage[sub.weakAdvantageStatus]" />
                    </view>
                    <view v-if="config.scoreType === 3" class="subject-item__score">
                      <text class="active">
                        {{ sub.score }}
                      </text>
                      <view v-if="sub.star > 0" class="star">
                        <view class="star-progress" :style="{ width: `${(sub.star / 5) * 100}%` }">
                          <view class="bar">
                            <image v-for="index in 5" :key="index" class="star-icon" :src="`${resourceUrl}star_light_active.png`" />
                          </view>
                        </view>
                        <image v-for="index in 5" :key="index" class="star-icon" :src="`${resourceUrl}star_light.png`" />
                      </view>
                    </view>
                    <view v-else class="subject-item__score">
                      <text class="active">
                        {{ sub.score }}
                      </text>/{{ sub.manfen }}
                    </view>
                  </view>
                  <view v-if="showRelease && examItem.papers.length % 3 !== 0 && ix === scoreList.length - 1" class="subject-tips">
                    <view class="subject-tips__publish">
                      <view class="text">
                        成绩陆续发布中
                      </view>
                      <view class="dot" />
                      <view class="dot" />
                      <view class="dot" />
                    </view>
                  </view>
                </view>
              </view>
              <view v-if="showRelease && examItem.papers.length % 3 === 0" class="subject-tips">
                <view class="subject-tips__publish">
                  <view class="text">
                    成绩陆续发布中
                  </view>
                  <view class="dot" />
                  <view class="dot" />
                  <view class="dot" />
                </view>
              </view>
            </view>
          </template>
          <!-- 已购考试报告 -->
          <view v-if="!isMember && examItem.analysisStatus === 1" class="sign">
            已购
          </view>
        </view>
        <view class="connect">
          <view class="connect-item" />
          <view class="connect-item" />
        </view>
        <!-- 原卷、答题卡、小题分 -->
        <view class="task">
          <view v-for="(item, index) in taskList" :key="index" class="task-item flex-row-center" @click.stop="taskClick(item)">
            <image class="task-item__icon" :src="resourceUrl + item.image" />
            <view class="task-item__title">
              {{ item.title }}
            </view>
          </view>
        </view>
        <view v-if="showLiankao" class="exam-list__footer" @click.stop="jumpLiankao(examItem)">
          <view class="flex-row-center">
            <image class="icon" :src="`${resourceUrl}report_icon.png`" />
            <view class="text">
              联考报告
            </view>
          </view>
          <u-icon name="arrow-right" color="#939393" size="24rpx" />
        </view>
      </view>
      <view v-else class="exam-list__none">
        <view class="popup">
          <view class="popup-title">
            温馨提示
          </view>
          <view class="popup-content">
            <text v-if="hasStudent">
              暂无考试数据
            </text>
            <view v-else class="popup-content__bind">
              <text>当前账号暂未绑定学生账号，想要体验完整考试功能，请立即绑定！</text>
              <view class="btn" @click="bindStudent">
                立即绑定
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { isHFSParent, isHFSStudent } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  props: {
    examItem: {
      type: Object,
      default: () => ({}),
    },
    hasStudent: {
      type: Boolean,
      default: false,
    },
    isMember: {
      type: Boolean,
      default: false,
    },
    showGuideStep: {
      type: Boolean,
      default: false,
    },
    config: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: ['reportEventParams', 'jumpPage', 'showPopup', 'bindStudent', 'examChange'],
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/exam/images/index/`,
      remindText: '本次考试应要求以等级展示成绩，购买VIP会员或单次报告，都无法查看具体分数。',
      isShowRemind: true,
      tagMap: {
        1: '期中',
        2: '期末',
        3: '月考',
        4: '竞赛',
        5: '普通',
      },
      scoreBadge: {
        1: require('../../static/index/medal_a.png'),
        2: require('../../static/index/medal_b.png'),
        3: require('../../static/index/medal_c.png'),
        4: require('../../static/index/medal_d.png'),
        5: require('../../static/index/medal_e.png'),
        6: require('../../static/index/medal_f.png'),
      },
      progressiveBadge: {
        1: require('../../static/index/medal_gold.png'),
        2: require('../../static/index/medal_silver.png'),
        3: require('../../static/index/medal_bronze.png'),
        4: require('../../static/index/medal_comeon.png'),
        5: require('../../static/index/medal_notice.png'),
      },
      subjectWeakAdvantage: {
        1: 'advantage.png',
        2: 'good.png',
        3: 'weak.png',
        4: 'inferior.png',
      },
      opts: {
        title: {
          name: '',
        },
        subtitle: {
          name: '',
        },
        extra: {
          arcbar: {
            width: 6.4,
            startAngle: 1,
            endAngle: 0,
            backgroundColor: '#FFF1DB',
          },
        },
      },
    }
  },
  computed: {
    prefix() {
      let prefix = ''
      // #ifdef MP-WEIXIN
      prefix = '/v1/be-proxy'
      // #endif
      return prefix
    },
    examProxy() {
      let prefix = ''
      // #ifdef MP-WEIXIN
      prefix = '/v1/exam-proxy'
      // #endif
      return prefix
    },
    showVip() {
      // #ifdef H5
      if (isHFSStudent()) {
        return false
      }
      // #endif
      return true
    },
    isHFSAppParent() {
      // #ifdef H5
      if (isHFSParent()) {
        return true
      }
      // #endif
      return false
    },
    visible() {
      return this.examItem && this.examItem.visible === 1
    },
    showRelease() {
      const diff = Math.abs(new Date().getTime() - new Date(this.examItem.time).getTime())
      return Math.floor(diff / (24 * 3600 * 1000)) <= 5
    },
    showLiankao() {
      return this.examItem.liankaoStatus === 1 && this.config.liankaoReport === 2
    },
    taskList() {
      const { score, scoreType, paperInspection } = this.config
      const params = { tab: 0, tabIndex: 0, score, scoreType, paperInspection }
      return [
        {
          title: '原卷',
          vip: false,
          type: 'original',
          image: 'original.png',
          event: 'ks_syyj_Byj',
          params,
        },
        {
          title: '答题卡',
          vip: false,
          type: 'sheet',
          image: 'sheet.png',
          event: 'ks_sydtk_Bdtk',
          params: { ...params, tab: 1, tabIndex: 1 },
        },
        {
          title: '小题分',
          vip: false,
          type: 'subtitle',
          image: 'subtitle.png',
          event: 'ks_syxtf_Bxtf',
          params: { ...params, tab: 2, tabIndex: 2 },
        },
      ]
    },
    examIdsMap() {
      return uni.getStorageSync('exam_closeRemind') || []
    },
    scoreList() {
      return this.chunkArray(this.examItem.papers || [], 3)
    },
    configOptions() {
      const { score, liankaoReportAvg, liankaoReportMax, liankaoReportStage, liankaoReportRank, scoreStage, rankType } = this.config
      const params = { score, liankaoReportAvg, liankaoReportMax, liankaoReportStage, liankaoReportRank, scoreStage, rankType }
      return uni.$u.platform === 'mp' ? encodeURIComponent(JSON.stringify(params)) : ''
    },
    radio() {
      const { score = 0, manfen = 0 } = this.examItem || {}
      return Math.floor((score / manfen) * 100)
    },
  },
  methods: {
    init(examId) {
      if (!this.examIdsMap[examId])
        this.isShowRemind = true
    },
    closeRemind() {
      const examIdsMap = { ...this.examIdsMap, [this.examItem.examId]: true }
      uni.setStorageSync('exam_closeRemind', examIdsMap)
      this.isShowRemind = false
    },
    taskClick(item) {
      // #ifdef H5
      item.event && this.$emit('reportEventParams', item.event)
      // #endif
      const { examId } = this.examItem
      if (this.hasStudent && !examId)
        return uni.$u.toast('暂无考试数据')
      this.$emit('jumpPage', item.type, { examId: `${examId}`, ...(item.params || {}) })
    },
    chunkArray(arr, chunkSize) {
      return arr.reduce((result, item, index) => {
        if (index % chunkSize === 0) {
          result.push([])
        }
        result[result.length - 1].push(item)
        return result
      }, [])
    },
    getChartData(item) {
      const data = item.score / item.manfen
      return {
        series: [
          {
            name: '成绩',
            data: data || 0,
            color: '#00C196',
          },
        ],
      }
    },
    showLevel() {
      const { scoreLevel = {}, levelConfig } = this.config
      const levels = scoreLevel.levels || levelConfig || []
      const params = {
        title: '应教育政策要求，不显示具体成绩数值，仅显示等级，等级划分的规则如下：',
        tips: '注：实星数量越多代表越优秀',
        columns: [{ name: '等级名称', key: 'name' }, { name: '相对总分比例范围', key: 'range' }],
        tableData: levels.map(({ name, start, end }) => ({ name, range: `${start}%~${end}%` })),
      }
      this.$emit('showPopup', 'tips', params)
    },
    showRemind() {
      this.$emit('showPopup', 'notice', { message: this.remindText })
    },
    showPart() {
      const params = {
        title: '应教育政策要求，不显示具体排名信息仅显示等第。等第划分规则如下：',
        columns: [{ name: '等第', key: 'name' }, { name: '对应排名(水平前%)', key: 'range' }],
        tableData: [
          { name: 'A1', range: '0~1' },
          { name: 'A2', range: '1~3' },
          { name: 'A3', range: '3~6' },
          { name: 'A4', range: '6~10' },
          { name: 'A5', range: '10~15' },
          { name: 'B1', range: '15~21' },
          { name: 'B2', range: '21~28' },
          { name: 'B3', range: '28~36' },
          { name: 'B4', range: '36~43' },
          { name: 'B5', range: '43~50' },
          { name: 'C1', range: '50~56' },
          { name: 'C2', range: '56~64' },
          { name: 'C3', range: '64~71' },
          { name: 'C4', range: '71~78' },
          { name: 'C5', range: '78~84' },
          { name: 'D1', range: '84~89' },
          { name: 'D2', range: '89~93' },
          { name: 'D3', range: '93~96' },
          { name: 'D4', range: '96~98' },
          { name: 'D5', range: '98~99' },
          { name: 'E', range: '99~100' },
        ],
      }
      this.$emit('showPopup', 'tips', params)
    },
    bindStudent() {
      this.$emit('bindStudent')
    },
    jumpAppraise() {
      const { name, time, scoreMedal, progressMedal } = this.examItem
      const { rankType } = this.config
      uni.navigateTo({ url: `/uni_modules/yjj-fe-uni-module/examPages/index/medal${uni.$u.queryParams({ rankType, name, time: uni.$u.timeFormat(time, 'yyyy-mm-dd'), scoreMedal, progressMedal })}` })
      this.$emit('reportEventParams', 'ks_syksxz_Bksxz')
    },
    examChange() {
      this.$emit('examChange', { current: 2, scroll: true })
    },
    async jumpLiankao({ examId, liankaoVisible, name: examName, mode: groupType }) {
      if (this.isMember || +liankaoVisible === 1) {
        return this.$emit('jumpPage', 'liankao', { examId, liankaoVisible, examName, groupType, config: this.configOptions })
      }
      // 获取最新的考试详情
      if (+liankaoVisible !== 1) {
        const examDetail = await this.getExamDetail()
        if (+examDetail.liankaoVisible === 1)
          return this.$emit('jumpPage', 'liankao', { examId, liankaoVisible, examName, groupType, config: this.configOptions })
      }
      const params = { examId, liankaoVisible, examName, groupType, config: this.configOptions, virtualGoodCode: '2013' }
      let url = `/pages/growth/exchange${uni.$u.queryParams(params)}`
      // #ifdef MP-WEIXIN
      url = `/pages/browser/browser?url=${encodeURIComponent(`${feConfig.mobileUrl}${url}`)}`
      // #endif
      return uni.navigateTo({ url })
    },
    async getExamDetail() {
      const { examId } = this.examItem
      const res = await uni.$http.get(`${this.examProxy}/v4/exam/home-page`, { examId })
      const { list = [] } = res.data || {}
      return list[0] || {}
    },
  },
}
</script>

<style lang="scss" scoped>
.exam-list {
  position: relative;
  &__detail {
    position: relative;
  }
  &__header {
    background: linear-gradient(180deg,#C4F5EB 0%, #F6F6F6 100%);
    border-radius: 28rpx 28rpx 0rpx 0rpx;
    padding: 24rpx 28rpx 114rpx 28rpx;
    .info {
      display: flex;
      align-items: center;
      justify-content: space-between;
      &-title {
        font-size: 28rpx;
        color: #008265;
      }
      &-replace {
        width: 156rpx;
        height: 46rpx;
        background: linear-gradient(275deg, #2ED9B3, #13CDA3);
        border-radius: 200rpx;
        font-size: 24rpx;
        font-weight: bold;
        color: #ffffff;
        &__icon {
          width: 18rpx;
          height: 16rpx;
          margin-right: 8rpx;
        }
      }
    }
  }
  &__content {
    position: relative;
    background: #ffffff;
    border-radius: 32rpx 32rpx 24rpx 24rpx;
    padding: 20rpx;
    margin: -90rpx 28rpx 0 28rpx;
    .result {
      width: 100%;
      position: relative;
      margin-bottom: 14rpx;
      padding: 0 8rpx;
      &-chart {
        width: 100%;
        &__hidden {
          position: absolute;
          left: 0;
          top: -10rpx;
          width: 212rpx;
          height: 148rpx;
          z-index: 10;
        }
        &__title {
          display: flex;
          align-items: baseline;
          font-size: 26rpx;
          color: #333333;
          margin-bottom: 10rpx;
          .gray {
            font-size: 22rpx;
            color: #939393;
            margin-left: 18rpx;
          }
        }
        &__info {
          display: flex;
          align-items: center;
          height: 90rpx;
          .rank {
            width: 206rpx;
            display: flex;
            margin-right: 26rpx;
            &-value {
              font-size: 64rpx;
              font-weight: bold;
              color: #333333;
              margin: 0 12rpx 0 4rpx;
            }
            &-content {
              &__question {
                width: 20rpx;
                height: 20rpx;
                margin: 10rpx 0 18rpx -10rpx;
              }
              .star {
                width: 120rpx;
                position: relative;
                display: flex;
                align-items: center;
                &-progress {
                  width: 0;
                  position: absolute;
                  top: 0;
                  left: 0;
                  overflow: hidden;
                  z-index: 1;
                  .bar {
                    width: 120rpx;
                    display: flex;
                    align-items: center;
                  }
                }
                &-icon {
                  width: 24rpx;
                  height: 24rpx;
                }
              }
            }
          }
          .score {
            width: 172rpx;
            margin-right: 34rpx;
            height: 100%;
            &-all {
              font-size: 28rpx;
              color: #939393;
              margin-bottom: 6rpx;
              .active {
                font-size: 44rpx;
                font-weight: bold;
                color: #333333;
                margin-right: 6rpx;
                line-height: 60rpx;
              }
            }
          }
          .line {
            width: 2rpx;
            height: 58rpx;
            background-color: #939393;
            margin-right: 20rpx;
            flex-shrink: 0;
          }
          .ranking {
            width: 100%;
            height: 76rpx;
            display: flex;
            justify-content: flex-end;
            align-items: flex-end;
            padding-bottom: 6rpx;
            position: relative;
            &-item {
              width: calc(100% / 3);
              font-size: 22rpx;
              color: #939393;
              display: flex;
              align-items: center;
              flex-direction: column;
              white-space: nowrap;
              &__score {
                position: relative;
                color: #333333;
                font-size: 26rpx;
                .question {
                  position: absolute;
                  top: 2rpx;
                  right: -22rpx;
                  width: 20rpx;
                  height: 20rpx;
                }
              }
              &__medals {
                display: flex;
                align-items: center;
                .icon {
                  width: 64rpx;
                  height: 64rpx;
                }
              }
              &__vip {
                width: 54rpx;
                height: 24rpx;
                margin-bottom: 16rpx;
              }
              &__name {
                display: flex;
                align-items: center;
              }
            }
            &-rank {
              position: absolute;
              right: -10rpx;
              top: -46rpx;
              width: 430rpx;
              height: 138rpx;
            }
          }
        }
      }
    }
    .tips {
      margin-bottom: 16rpx;
      ::v-deep .u-notice-bar {
        padding: 9rpx 24rpx;
      }
    }
    .notice {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 52rpx;
      background: #f6f6f6;
      border-radius: 12rpx;
      margin-bottom: 16rpx;
      &-left {
        margin: 0 10rpx 0 24rpx;
      }
      &-content {
        flex: 1;
        flex-wrap: nowrap;
        overflow: hidden;
        &__text {
          display: flex;
          .message {
            width: fit-content;
            word-break: keep-all;
            white-space: nowrap;
            animation: moveX 20s linear infinite;
            font-size: 20rpx;
            color: #939393;
            &:last-child {
              padding-left: 40rpx;
            }
          }
        }
      }
      &-right {
        padding: 16rpx;
      }
    }
    .hidden {
      width: 100%;
    }
    .subject {
      position: relative;
      padding: 14rpx 0;
      background: #f6f6f6;
      border-radius: 24rpx;
      &-score {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        &__list {
          width: 100%;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          &:last-child {
            .subject-item {
              &::after {
                display: none;
              }
            }
          }
        }
        .subject-tips {
          width: 210rpx;
          display: flex;
          justify-content: center;
          margin-top: 0;
        }
      }
      &-tips {
        display: flex;
        justify-content: center;
        align-items: baseline;
        margin-top: 20rpx;
        &__publish {
          display: flex;
          justify-content: center;
          align-items: baseline;
          .text {
            font-size: 22rpx;
            color: #939393;
            white-space: nowrap;
          }
          .dot{
            width: 6rpx;
            height: 6rpx;
            background-color: #c8c8c8;
            border-radius: 50%;
            margin-left: 6rpx;
            &:nth-of-type(2) {
              animation: jump 1s linear infinite;
            }
            &:nth-of-type(3) {
              animation: jump 1s linear infinite;
              animation-delay: 0.25s;
            }
            &:nth-of-type(4) {
              animation: jump 1s linear infinite;
              animation-delay: 1.5s;
            }
          }
        }
      }
      &-item {
        position: relative;
        width: calc(100% / 3);
        padding: 10rpx 10rpx 10rpx 46rpx;
        &__title {
          width: 100%;
          font-size: 24rpx;
          color: #939393;
          display: flex;
          align-items: center;
          margin-bottom: 4rpx;
          .tag {
            width: 30rpx;
            height: 30rpx;
            margin-left: 6rpx;
            flex-shrink: 0;
          }
        }
        &__score {
          display: flex;
          align-items: baseline;
          font-size: 24rpx;
          color: #939393;
          .active {
            font-size: 28rpx;
            color: #333333;
          }
          .star {
            width: 100rpx;
            position: relative;
            display: flex;
            align-items: center;
            margin-left: 4rpx;
            &-progress {
              width: 0;
              position: absolute;
              top: 0;
              left: 0;
              overflow: hidden;
              z-index: 1;
              background-color: #f6f6f6;
              .bar {
                width: 100rpx;
                display: flex;
                align-items: center;
              }
            }
            &-icon {
              width: 20rpx;
              height: 20rpx;
            }
          }
        }
        &::before {
          content: '';
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          height: 60rpx;
          border-left: 1rpx dashed #e7e7e7;
        }
        &::after {
          content: '';
          position: absolute;
          left: 50%;
          bottom: 0;
          transform: translateX(-50%);
          width: 136rpx;
          border-bottom: 1rpx dashed #e7e7e7;
        }
        &:nth-child(3n) {
          &::before {
            display: none;
          }
        }
      }
    }
    .sign {
      padding: 2rpx 14rpx;
      font-size: 22rpx;
      color: #2ed9b3;
      border: 2rpx solid #2ed9b3;
      border-radius: 8rpx;
      position: absolute;
      right: 8rpx;
      top: 10rpx;
    }
  }
  .connect {
    display: flex;
    justify-content: space-between;
    padding: 0 84rpx;
    margin: 0 28rpx;
    &-item {
      width: 16rpx;
      height: 24rpx;
      background: #ffffff;
    }
  }
  .task {
    display: flex;
    background: #ffffff;
    border-radius: 32rpx;
    padding: 18rpx 0;
    margin: 0 28rpx 16rpx 28rpx;
    &-item {
      height: 44rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      width: calc(100% / 3);
      border-right: 2rpx solid #f6f6f6;
      &:last-child {
        border-right: none;
      }
      &__icon {
        width: 28rpx;
        height: 28rpx;
        margin-right: 12rpx;
      }
      &__title {
        font-size: 28rpx;
        color: #333333;
      }
    }
  }
  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 72rpx;
    background: linear-gradient(132deg,rgba(192,255,220,0.8), #ffffff 11%, #ffffff 45%);
    border: 2rpx solid #ffffff;
    border-radius: 20rpx;
    margin: 0 28rpx 16rpx 28rpx;
    padding: 0 28rpx;
    .icon {
      width: 36rpx;
      height: 36rpx;
      margin-right: 10rpx;
    }
    .text {
      font-size: 28rpx;
      color: #333333;
    }
  }
  &__more {
    position: absolute;
    left: 100%;
    top: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    padding-left: 20rpx;
    background: #f6f6f6;
    border-radius: 24rpx;
    .text {
      font-size: 30rpx;
      color: #939393;
      margin-left: 15rpx;
      writing-mode: vertical-lr;
      letter-spacing: 6rpx;
    }
  }
  &__left, &__right {
    width: 90rpx;
    height: 90rpx;
    position: absolute;
    top: 416rpx;
    z-index: 10;
  }
  &__left {
    left: -28rpx;
  }
  &__right {
    right: -28rpx;
  }
  &__none {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 10rpx auto 32rpx;
    .popup {
      width: 530rpx;
      height: 306rpx;
      padding: 20rpx 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      background: linear-gradient(180deg,#fffae0, #ffffff 30%, #ffffff);
      border-radius: 30rpx;
      box-shadow: 0rpx 4rpx 12rpx 0rpx rgba(0,0,0,0.06);
      &-title {
        width: 100%;
        font-size: 32rpx;
        font-weight: bold;
        color: #333333;
        text-align: center;
      }
      &-content {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 30rpx;
        color: #333333;
        text-align: center;
        line-height: 44rpx;
        &__bind {
          margin: 0 30rpx;
          .btn {
            width: 238rpx;
            height: 64rpx;
            font-size: 30rpx;
            color: #ffffff;
            font-weight: 500;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 28rpx auto 0;
            background: linear-gradient(225deg,#00e7b3, #00b78e);
            border-radius: 40rpx;
          }
        }
        &__shield {
          margin: 0 64rpx;
        }
      }
    }
  }
}
@supports not (backdrop-filter: none) {
  .result-chart__hidden {
    background: #f9f9f9 !important;
    border-radius: 24rpx;
  }
  .result-rank, .exam-list__none {
    background: #fff !important;
  }
}
@keyframes moveX {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-100%);
  }
}
@keyframes jump {
  0% {
      transform: translateY(0);
  }
  25% {
      transform: translateY(-6rpx);
  }
  50%, 100%{
      transform: translateY(0);
  }
}
</style>
