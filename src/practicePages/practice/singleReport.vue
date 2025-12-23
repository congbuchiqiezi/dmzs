<template>
  <view class="single-report">
    <view class="single-report__content">
      <view class="content-detail">
        <view class="content-detail__desc">
          <view v-if="cuotiType" class="info">
            <view class="info-title">
              {{ cuotiText[cuotiType].title }}
            </view>
            <view class="info-desc">
              {{ `消除错题：${report.mastery || 0}道` }}丨用时：{{ $u.timeFormat((report.takeTime || 0) * 1000, 'MM分ss秒') }}
            </view>
          </view>
          <view v-else class="info">
            <view class="info-title">
              {{ report.chapterName }}
            </view>
            <view class="info-desc">
              难易度：{{ hardModes[report.difficulty] }}丨用时：{{ $u.timeFormat((report.takeTime || 0) * 1000, 'MM分ss秒') }}
            </view>
          </view>
          <view class="chart">
            <qiun-data-charts type="arcbar" :canvas2d="true" :opts="opts" :chart-data="chartData" />
          </view>
        </view>
        <view class="content-detail__card">
          <view class="card-title">
            答题卡
          </view>
          <view class="card-desc">
            <view class="card-desc__item right">
              正确
            </view>
            <view class="card-desc__item wrong">
              错误
            </view>
            <view class="card-desc__item half">
              半对
            </view>
          </view>
          <view class="card-list">
            <view v-for="(item, index) in report.questions" :key="index" class="card-list__item" :class="practiceScore[item.score] || 'empty'" @click="questionsAnalysis(index)">
              {{ index + 1 }}
            </view>
          </view>
        </view>
        <view class="content-detail__evaluation">
          <text class="active">
            老师评价：
          </text>{{ evaluation }}
        </view>
      </view>
      <view v-if="tableData.length" class="content-kb">
        <view class="content-kb__title">
          知识点分布
        </view>
        <ITable :columns="columns" :data="tableData" />
      </view>
    </view>
    <view class="single-report__footer">
      <view class="button" @click="wrongBook">
        错题本
      </view>
      <view class="content">
        <view class="analysis button" @click="questionsAnalysis(-1)">
          查看错题解析<u-badge max="99" :value="wrongCount" absolute :offset="[-4, -4]" />
        </view>
        <view v-if="cuotiType" class="again button" @click="nextRemove">
          {{ cuotiText[cuotiType].btnTitle }}
        </view>
        <view v-else class="again button" @click="nextPractice">
          继续练习
        </view>
      </view>
    </view>
    <image class="single-report__bg" src="../static/setting_bg.png" mode="widthFix" />
    <u-popup :show="popup.show" :mode="popup.mode" :round="popup.round" @close="popup.show = false">
      <view class="single-report-popup">
        <image class="single-report-popup__icon" :src="popupContent.icon" />
        <view class="single-report-popup__title">
          {{ popupContent.text }}
        </view>
        <view class="single-report-popup__content">
          <view>模式：{{ hardModes[report.difficulty] }}</view>
          <view>用时：{{ $u.timeFormat((report.takeTime || 0) * 1000, 'MM分ss秒') }}</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import iTable from '../../components/i-table.vue'
import { PracticeMode } from '@/enums'

export default {
  components: { ITable: iTable },
  data() {
    return {
      options: {},
      report: {},
      columns: [{
        name: '知识点',
        key: 'name',
      }, {
        name: '答对题数',
        key: 'right',
      }, {
        name: '练习题数',
        key: 'total',
      }, {
        name: '比例/总题',
        key: 'accuracy',
      }],
      popup: {
        show: false,
        round: 20,
        mode: 'center',
      },
      cuotiText: {
        cuoti: {
          title: '错题在线复习',
          btnTitle: '继续消除',
        },
        exam: {
          title: '考试错题',
          btnTitle: '继续练习',
        },
        record: {
          title: '错题批改',
          btnTitle: '继续批改',
        },
      },
      opts: {
        title: {
          color: '#ffba1d',
          fontSize: 16,
        },
        subtitle: {
          color: '#939393',
          fontSize: 12,
        },
        extra: {
          arcbar: {
            type: 'circle',
            width: 6,
            startAngle: 1.5,
            backgroundColor: '#E6E6E6',
          },
        },
      },
      chartData: {},
    }
  },
  computed: {
    hardModes() {
      return PracticeMode
    },
    practiceScore() {
      return { '-1': 'empty', '0': 'wrong', '0.5': 'half', '1': 'right' }
    },
    questionsNum() {
      const { questions = [] } = this.report
      return questions.length
    },
    rightCount() {
      const { questions = [] } = this.report
      const right = questions.filter(item => item.score === 1)
      const half = questions.filter(item => item.score === 0.5)
      return right.length + half.length * 0.5
    },
    wrongCount() {
      const { questions = [] } = this.report
      const wrong = questions.filter(item => item.score === 0)
      return wrong.length
    },
    accuracy() {
      const { questions = [] } = this.report
      const score = (this.rightCount) / questions.length * 100
      return Math.round(score || 0)
    },
    popupContent() {
      const popupText = [
        {
          accuracy: [0, 0],
          icon: require('../static/pensive_face.png'),
          text: [
            '共答对x题，更要努力学习！',
            '共答对x题，要更加勤奋！',
            '共答对x题，更要加油学习！',
          ],
        },
        {
          accuracy: [0, 50],
          icon: require('../static/smiling_face_with_smiling_eyes.png'),
          text: [
            '共答对x题，不要放弃！',
            '共答对x题，要更仔细哦！',
            '共答对x题，更要认真些！',
          ],
        },
        {
          accuracy: [50, 80],
          icon: require('../static/grinning_face.png'),
          text: [
            '共答对x题，继续加油！',
            '共答对x题，继续努力！',
            '共答对x题，多加练习！',
          ],
        },
        {
          accuracy: [80, 100],
          icon: require('../static/grinning_face_with_smiling_eyes.png'),
          text: [
            '共答对x题，再认真些！',
            '共答对x题，再细心些！',
            '共答对x题，继续加油！',
          ],
        },
        {
          accuracy: [100, 100],
          icon: require('../static/partying_face.png'),
          text: [
            '共答对x题，很棒！',
            '共答对x题，不要骄傲！',
            '共答对x题，很优秀！',
          ],
        },
      ]
      const { text = [], icon = '' } = popupText.find(({ accuracy }) => (this.accuracy === accuracy[0]) || (this.accuracy >= accuracy[0] && this.accuracy < accuracy[1]))
      return { text: text[Math.floor(Math.random() * text.length)].replace('x', this.rightCount), icon }
    },
    evaluation() {
      const evaluationText = [
        {
          accuracy: [0, 0],
          text: [
            '尽管有些困难，但你迈出了第一步',
            '你正在朝着正确的方向前进，继续加油！',
            '相信自己，再坚持一下你是可以做到的',
            '勤奋是打开知识殿堂的钥匙',
            '认真是成功的开始，现在你已经迈出了第一步',
            '看来这些问题对你来讲有点难，先学习一下相关知识点的视频吧！',
          ],
        },
        {
          accuracy: [0, 50],
          text: [
            '错误并不可怕，它们是学习和成长的机会。继续努力，你会变得更加优秀！',
            '付出努力就像播种一样，只有经过耕耘，才能收获丰盛的果实',
            '不论困难多大，我相信你有能力克服它们！',
            '你取得了可喜的进步！继续努力，你会做的更好！',
            '你的勤奋和毅力是值得赞赏的。请继续坚持下去，你会获得应有的回报！',
          ],
        },
        {
          accuracy: [50, 80],
          text: [
            '坚持不懈的努力是成功的关键。即使路途曲折，也要继续前行。相信你',
            '成功需要时间和努力。只要你继续坚持下去，你将收获美好的成果',
            '继续保持这种良好的努力，你将会取得更大的突破',
            '不论目标有多遥远，只要你勇往直前，总会接近它',
            '你展现出了良好的学习态度和积极的动力。坚持下去，你会取得更大的突破！',
          ],
        },
        {
          accuracy: [80, 100],
          text: [
            '每一次努力都离成功更近一步。别让挫折打败你，继续迈向成功的道路',
            '追逐目标需要毅力和决心。无论遇到什么困难，都要信任自己的能力并坚持下去',
            '勇敢面对挑战，不断提升自己。只有这样，你才能达到自己心中真正的目标',
            '奋斗的过程充满起伏，只要你保持信心，不断努力，成功将会属于你',
            '你已经基本掌握了做题的方式，再加强练习，100%的正确率近在咫尺！',
            '成功往往隐藏在最艰难的时刻。坚持下去，你将发现自己比想象中更强大',
          ],
        },
        {
          accuracy: [100, 100],
          text: [
            '你诠释了努力就会有收获的学习态度，继续加油，你会达到更高的目标！',
            '你的努力和毅力在学习中得到了充分展现。继续保持这种态度，你将无限接近成功！',
            '继续保持探索精神，你将为自己创造更多机会！',
            '当你感到疲倦时，请记住为了梦想而奋斗的意义，坚定地走下去',
            '看来这部分知识点你已经掌握了，继续迈向下一个征程吧！',
          ],
        },
      ]
      const { text = [] } = evaluationText.find(({ accuracy }) => (this.accuracy === accuracy[0]) || (this.accuracy >= accuracy[0] && this.accuracy < accuracy[1]))
      return text[Math.floor(Math.random() * text.length)]
    },
    tableData() {
      const { knowledgeSummary = [], knowledges = [] } = this.report
      return (this.cuotiType ? knowledges : knowledgeSummary).map(item => ({
        name: item.name,
        right: item.right,
        total: item.total,
        accuracy: `${Math.round(item.total / this.questionsNum * 100)}%`,
      }))
    },
    cuotiType() {
      return this.options.type
    },
  },
  async onLoad(options) {
    this.options = options
    uni.setNavigationBarTitle({ title: options.title || '练习报告' })
    await this.getReport(options.id)
    options.popup && (this.popup.show = true)
  },
  methods: {
    // 获取练习报告
    async getReport(id) {
      const url = this.cuotiType ? `/v3/cuoti/paper/question?pid=${id}` : `/v3/practice?id=${id}`
      const res = await uni.$http.get(url)
      this.report = res.data
      this.opts.title.name = `${this.rightCount}/${this.questionsNum}`
      this.opts.subtitle.name = `答对${this.rightCount}题`
      this.chartData = {
        series: [{
          name: '成绩',
          data: this.rightCount / this.questionsNum,
          color: '#FFBA1D',
        }],
      }
    },
    wrongBook() {
      return uni.navigateTo({
        url: '/questionPages/index/index',
      })
    },
    questionsAnalysis(current) {
      const { questions = [] } = this.report
      const wrong = questions.filter(item => item.score === 0)
      if (current === -1 && !wrong.length)
        return uni.$u.toast('没有错题解析')
      return uni.navigateTo({
        url: `/practicePages/practice/questionsAnalysis?current=${current}${this.cuotiType ? `&type=${this.cuotiType}` : ''}`,
        success: (res) => {
          res.eventChannel.emit('questionsAnalysis', { questions: current === -1 ? wrong : questions, subject: this.report.subject || this.options.subject })
        },
      })
    },
    async nextPractice() {
      const { subject, chapterId, chapterName, nodeId, nodeName, knowledgeIds } = this.report
      const res = await uni.$http.post('/v3/practice', { subject, chapterId, chapterName, nodeId, nodeName, knowledgeIds })
      const { id } = res.data
      if (!id)
        return uni.$u.toast('练习创建失败')
      return uni.redirectTo({
        url: `/practicePages/practice/index?id=${res.data.id}`,
      })
    },
    nextRemove() {
      const delta = this.cuotiType === 'exam' ? 2 : 1
      uni.navigateBack({ delta })
    },
  },
}
</script>

<style lang="scss" scoped>
  .single-report {
    position: relative;
    min-height: 100vh;
    &__content {
      width: 100%;
      position: absolute;
      top: 55rpx;
      left: 0;
      padding: 0 30rpx 150rpx;
      z-index: 1;
      .content-detail {
        background: #fffcf4;
        border-radius: 16rpx;
        padding: 30rpx;
        margin-bottom: 42rpx;
        &__desc {
          display: flex;
          justify-content: space-between;
          .info {
            .info-title {
              font-size: 30rpx;
              font-weight: 500;
              color: #333;
              margin-bottom: 24rpx;
            }
            .info-desc {
              font-size: 24rpx;
              color: #333;
            }
          }
          .chart {
            width: 180rpx;
            height: 180rpx;
          }
        }
        &__card {
          .card-title {
            font-size: 28rpx;
            font-weight: 500;
            color: #333;
            margin-bottom: 12rpx;
          }
          .card-desc {
            display: flex;
            align-items: center;
            margin-bottom: 50rpx;
            .card-desc__item {
              font-size: 26rpx;
              color: #939393;
              margin-right: 50rpx;
              &::before {
                content: '';
                display: inline-flex;
                width: 18rpx;
                height: 18rpx;
                border-radius: 50%;
                margin-right: 10rpx;
              }
              &.right::before {
                background: #4bc25e;
              }
              &.wrong::before {
                background: #FF4D2B;
              }
              &.half::before {
                background: #FFBA1D;
              }
            }
          }
          .card-list {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            margin: 0 0 40rpx -30rpx;
            .card-list__item {
              width: 65rpx;
              height: 65rpx;
              display: flex;
              justify-content: center;
              align-items: center;
              font-size: 29rpx;
              font-weight: 500;
              color: #fff;
              border-radius: 50%;
              margin: 0 0 30rpx 30rpx;
              &.right {
                background: #4bc25e;
              }
              &.wrong {
                background: #FF4D2B;
              }
              &.half {
                background: #FFBA1D;
              }
              &.empty {
                position: relative;
                background: #e6e6e6;
                &::after {
                  content: '未答';
                  width: 100%;
                  position: absolute;
                  bottom: 0;
                  left: 50%;
                  transform: translate(-50%, 50%);
                  font-size: 18rpx;
                  color: #939393;
                  text-align: center;
                }
              }
            }
          }
        }
        &__evaluation {
          background: #fff6e1;
          border-radius: 16rpx;
          padding: 30rpx;
          font-size: 26rpx;
          color: #333333;
          line-height: 43rpx;
          .active {
            font-weight: 500;
          }
        }
      }
      .content-kb {
        &__title {
          font-size: 30rpx;
          color: #282423;
          margin-bottom: 24rpx;
        }
      }
    }
    &__footer {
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
      z-index: 10;
      .button {
        background: #fff6e1;
        border-radius: 32rpx;
        padding: 12rpx 24rpx;
        font-size: 30rpx;
        font-weight: 500;
        color: #ffba1d;
        &.again {
          background: #ffba1d;
          color: #fff;
        }
      }
      .content {
        display: flex;
        align-items: center;
        .analysis {
          position: relative;
          margin-right: 25rpx;
        }
      }
    }
    &__bg {
      width: 100%;
    }
    &-popup {
      width: 650rpx;
      padding: 36rpx 46rpx 42rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      &__icon {
        width: 128rpx;
        height: 128rpx;
        margin-bottom: 20rpx;
      }
      &__title {
        font-size: 34rpx;
        font-weight: 500;
        color: #333333;
        margin-bottom: 24rpx;
      }
      &__content {
        width: 100%;
        font-size: 28rpx;
        color: #939393;
        margin-bottom: 45rpx;
        display: flex;
        align-items: center;
        justify-content: space-around;
      }
    }
  }
</style>
