<template>
  <view class="point">
    <view class="point-header">
      <view class="point-header__name">
        {{ pointAnalysis.name }}
      </view>
      <view class="point-header__score">
        满分{{ pointAnalysis.score }}
      </view>
    </view>
    <view class="point-type">
      <view v-for="(item, index) in pointAnalysis.type_score" :key="index" class="point-type__item">
        <view class="score">
          {{ item.score }}<text class="active">
            分
          </text>
        </view>
        <view class="type">
          {{ item.type }}
        </view>
      </view>
    </view>
    <u-gap height="18rpx" bg-color="#f2f2f2" />
    <view class="point-chart">
      <view class="point-chart__title">
        知识点分值占比
      </view>
      <view class="point-chart__chart">
        <qiun-data-charts type="pie" :canvas2d="true" :opts="pieOpts" :chart-data="pieData" />
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      pointAnalysis: {},
      pieOpts: {
        legend: {
          position: 'top',
          lineHeight: 30,
        },
      },
    }
  },
  computed: {
    pieData() {
      const { statistics = {} } = this.pointAnalysis
      const { children = [] } = statistics
      const data = children.map((item) => {
        return {
          name: item.name,
          value: Number.parseFloat(this.getTreeLastChild(item.children).reduce((total, cur) => total + cur.proportion, 0).toFixed(2)),
        }
      })
      return {
        series: [{ data }],
      }
    },
  },
  onLoad() {
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('pointAnalysis', (data) => {
      this.pointAnalysis = data
    })
  },
  methods: {
    // 获取树形最后一级
    getTreeLastChild(tree) {
      if (!tree || !tree.length)
        return []
      const result = []
      tree.forEach((item) => {
        if (item.children && item.children.length) {
          result.push(...this.getTreeLastChild(item.children))
        }
        else {
          result.push(item)
        }
      })
      return result
    },
  },
}
</script>

<style lang="scss" scoped>
.point {
  min-height: 100vh;
  &-header {
    padding: 30rpx 30rpx 30rpx 0;
    margin: 0 -30rpx 0 30rpx;
    border-bottom: 1px solid #e5e5e5;
    &__name {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 20rpx;
    }
    &__score {
      font-size: 28rpx;
      color: #999;
    }
  }
  &-type {
    display: flex;
    flex-wrap: wrap;
    padding: 30rpx 30rpx 0;
    &__item {
      width: 25%;
      position: relative;
      text-align: center;
      margin-bottom: 30rpx;
      .score {
        font-size: 34rpx;
        color: #282423;
        margin-bottom: 5rpx;
        .active {
          font-size: 26rpx;
        }
      }
      .type {
        font-size: 28rpx;
        color: #54423D;
      }
    }
  }
  &-chart {
    padding: 0 30rpx;
    &__title {
      height: 100rpx;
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
    &__chart {
      height: 800rpx;
    }
  }
}
</style>
