<template>
  <view id="simulation" class="simulation">
    <view class="simulation-main">
      <view class="nameInfo">
        {{ options.examName }}
      </view>
      <view class="scoreInfo">
        <view class="item">
          <view class="count">
            {{ scoreInfo.scoreS }}
          </view>
          <view class="text">
            我的分数
          </view>
        </view>
        <view class="item">
          <view class="count">
            {{ scoreInfo.classRankS }}
          </view>
          <view class="text">
            {{ classRanking }}
          </view>
        </view>
        <view class="item">
          <view class="count">
            {{ scoreInfo.gradeRankS }}
          </view>
          <view class="text">
            {{ gradeRanking }}
          </view>
        </view>
      </view>
      <view class="vs">
        <image src="../../static/examArena/simulation/simu_icon_vs.png" class="picture" />
      </view>
    </view>
    <view class="simulation-simulate">
      <view class="nameInfo">
        模拟成绩
      </view>
      <view class="tips">
        当前模拟数据为：
        <span v-if="options.itemType === '1'">模拟分数：{{ options.value }}</span>
        <span v-else-if="options.itemType === '2'">班级排名第{{ options.value }}名</span>
        <span v-else-if="options.itemType === '3'">年级排名第{{ options.value }}名</span>
      </view>
      <view class="scoreInfo">
        <view class="item">
          <view class="count">
            {{ resultData.scoreS || '**' }}
          </view>
          <view class="text">
            我的分数
          </view>
        </view>
        <view class="item">
          <view class="count">
            {{ resultData.classRank || '**' }}
          </view>
          <view class="text">
            班级排名
          </view>
        </view>
        <view class="item">
          <view class="count">
            {{ isMember ? resultData.gradeRank : '**' }}
          </view>
          <view class="text">
            年级排名
          </view>
        </view>
      </view>
    </view>
    <view v-if="showBtn" class="simulation-btns">
      <view class="continue" @click="handleEvent">
        继续模拟
      </view>
      <!-- <view @click="handleEvent(2)" class="screenshot">截图保存</view> -->
    </view>
  </view>
</template>

<script>
import ticket from './ticket.js'
import { isHFSApp, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  mixins: [ticket],
  data() {
    return {
      resultData: {},
      scoreInfo: {},
      classRanking: '班级排名',
      gradeRanking: '年级排名',
      showBtn: true,
    }
  },
  computed: {
    isHFSApp() {
      return isHFSApp()
    },
  },
  async onLoad() {
    this.handleConfig()
    this.getSimulation()
    this.handleSimulation()
    nativeBridge.registerHandler('showButton', () => { this.showButton() })
  },
  methods: {
    /* 处理参数屏蔽配置 */
    handleConfig() {
      const rankType = this.config.rankType
      const rankTexts = {
        3: { classRanking: '班级击败率', gradeRanking: '年级击败率' },
        4: { classRanking: '班级等第', gradeRanking: '年级等第' },
        6: { classRanking: '班级击败率', gradeRanking: '年级击败率' },
      }

      const texts = rankTexts[rankType] || { classRanking: '班级排名', gradeRanking: '年级排名' }
      this.classRanking = texts.classRanking
      this.gradeRanking = texts.gradeRanking
    },
    /* 获取模拟成绩 */
    async getSimulation() {
      const res = await uni.$http.get(`/v2/exam/${this.options.examId}/simulation`)
      this.scoreInfo = res.data
    },
    /* 获取模拟数据 */
    async handleSimulation() {
      const params = {
        value: +this.options.value,
        examId: this.options.examId,
        payerType: 5,
        type: +this.options.itemType,
      }
      const res = await uni.$http.post(`/v2/exam/${this.options.examId}/simulation`, params)
      this.resultData = res.data
    },
    handleEvent() {
      uni.navigateBack()
    },
    showButton() {
      this.showBtn = true
    },
  },
}
</script>

<style lang="scss" scoped>
  .simulation {
    min-height: 100vh;
    background: url('../../static/examArena/simulation/simu_bg_result.png') no-repeat;
    background-size: 100% 100%;
    padding: 20rpx 0;
    &-main {
        margin: 100rpx 30rpx 0rpx 30rpx;
        background-color: #ffffff;
        border-radius: 20rpx;
        padding: 40rpx 0;
        position: relative;
        .nameInfo{
            width: 100%;
            text-align: center;
            font-size: 36rpx;
            color: #333;
        }
        .scoreInfo {
            width: 100%;
            display: flex;
            justify-content: space-evenly;
            margin-top: 60rpx;
            padding-bottom: 20rpx;
            .item {
                flex: 1;
                display: flex;
                justify-content: center;
                align-items: center;
                flex-direction: column;
                .count{
                    color: #f3552f;
                    font-size: 32rpx;
                    font-weight: bold;
                }
                .text{
                    color: #939393;
                    font-size: 32rpx;
                    margin: 20rpx 0;
                }
            }
        }
        .vs {
            position: absolute;
            left: 50%;
            bottom: -25%;
            transform: translateX(-50%);
            .picture{
                width: 120rpx;
                height: 120rpx;
            }
        }
    }
    &-simulate {
      background-color: #ffffff;
      margin: 20rpx 30rpx 0rpx 30rpx;
      border-radius: 20rpx;
      min-height: 400rpx;
      padding-top: 100rpx;
        .nameInfo{
            width: 100%;
            text-align: center;
            font-size: 36rpx;
            color: #333;
        }
        .tips {
            margin: 20rpx 30rpx 0rpx 30rpx;
            height: 80rpx;
            background-color: #ecede5;
            border-radius: 40rpx;
            font-size: 28rpx;
            color: #939393;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        .scoreInfo {
            width: 100%;
            display: flex;
            justify-content: space-evenly;
            margin-top: 60rpx;
            padding-bottom: 20rpx;
            .item{
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-direction: column;
            .count{
                color: #f3552f;
                font-size: 32rpx;
                font-weight: bold;
            }
            .text{
                color: #939393;
                font-size: 32rpx;
                margin: 20rpx 0;
            }
            }
        }
    }
    &-btns {
        width: 100%;
        display: flex;
        justify-content: space-evenly;
        padding: 40rpx 40rpx;
        .continue,.screenshot{
            width: 270rpx;
            height: 90rpx;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-size: 32rpx;
            margin: 0 40rpx;
        }
        .continue{
            background: url('../../static/examArena/simulation/simu_btn_moni_pressed.png') no-repeat;
            background-size: 100% 100%;
        }
        .screenshot{
            background: url('../../static/examArena/simulation/simu_btn_jietu_pressed.png')  no-repeat;
            background-size: 100% 100%;
        }
    }
  }
</style>
