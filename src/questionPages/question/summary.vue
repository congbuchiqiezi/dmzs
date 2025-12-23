<template>
  <view class="summary">
    <view class="banner">
      <view class="banner-item">
        <view class="banner-item__title">
          错题消除
        </view>
        <view class="banner-item__content">
          <view class="item">
            <view class="common count">
              {{ detail.masterTotal || 0 }}
            </view>
            <view class="common name">
              总计消除
            </view>
          </view>
          <view class="item">
            <view class="common count">
              {{ detail.masterMonth || 0 }}
            </view>
            <view class="common name">
              本月
            </view>
          </view>
        </view>
      </view>
      <view class="banner-item">
        <view class="banner-item__title">
          错题复习
        </view>
        <view class="banner-item__content">
          <view class="item">
            <view class="common count">
              {{ detail.practice || 0 }}
            </view>
            <view class="common name">
              总计复习
            </view>
          </view>
          <view class="item">
            <view class="common count">
              {{ detail.practiceMonth || 0 }}
            </view>
            <view class="common name">
              本月
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="static">
      <view class="common-title">
        学科错题消除统计
      </view>
      <view v-if="chartData.categories && chartData.categories.length" class="static-content chart">
        <qiun-data-charts type="column" :canvas2d="true" :opts="opts" :chart-data="chartData" :tooltip-show="false" @get-index="showColumnTooltip" />
      </view>
      <Empty v-else margin-top="20rpx" font-size="28rpx" :image-show="false" />
    </view>

    <view class="collect">
      <view class="common-title">
        {{ `错题收录（${detail.month || currentMonth}月）` }}
      </view>
      <view v-if="subjectType.length || subjectCuoti.length" class="collect-content">
        <view v-if="subjectType.length" class="collect-content__list">
          <view v-for="item in subjectType" :key="item.type" class="item">
            <view class="name">
              {{ item.type }}
            </view>
            <view class="count">
              {{ item.count }}
            </view>
          </view>
          <view class="item empty" />
        </view>
        <view v-if="subjectCuoti.length" class="collect-content__sub">
          <view v-for="item in subjectCuoti" :key="item.subject" class="item">
            {{ `${item.subject}：${item.count}道` }}
          </view>
          <view class="item empty" />
        </view>
      </view>
      <Empty v-else margin-top="20rpx" font-size="28rpx" :image-show="false" />
    </view>

    <view class="knowledge">
      <view class="common-title">
        {{ `薄弱知识点（${detail.month || currentMonth}月）` }}
      </view>
      <view v-if="subjectknowledge.length" class="knowledge-subject">
        <view v-for="item in subjectknowledge" :key="item.subject" class="knowledge-subject__item">
          {{ `${item.subject}：${item.count}个` }}
        </view>
      </view>
      <view v-if="knowledges.length" class="knowledge-table">
        <ITable class="content-table" :columns="columns" :data="knowledges" />
      </view>
      <Empty v-if="!(subjectknowledge.length || knowledges.length)" margin-top="20rpx" font-size="28rpx" :image-show="false" />
    </view>
  </view>
</template>

<script>
import iTable from '../../components/i-table.vue'
import empty from '../../components/empty.vue'
import uCharts from '@/uni_modules/qiun-data-charts/js_sdk/u-charts/config-ucharts.js'

export default {
  components: { ITable: iTable, Empty: empty },
  data() {
    return {
      columns: [
        { name: '知识点', key: 'name' },
        { name: '学科', key: 'subject' },
        { name: '高/中考命中率', key: 'chance' },
        { name: '错题数量', key: 'cuoti' },
      ],
      opts: {
        color: ['#00C196'],
        unit: '分',
        fontSize: 10,
        fontColor: '#54423D',
        dataLabel: false,
        legend: {
          show: false,
        },
        yAxis: {
          data: [
            {
              format: 'yAxisFixed',
              tofix: 0,
            },
          ],
        },
        extra: {
          column: {
            type: 'group',
            categoryGap: 2,
          },
          tooltip: {
            legendShow: false,
            borderRadius: 4,
          },
        },
      },
      chartData: {},
      currentMonth: '',
      detail: {},
    }
  },
  onLoad() {
    this.currentMonth = new Date().getMonth() + 1
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('detail', (data) => {
      this.detail = data.detail
      const { subjectMastery = [] } = this.detail
      this.chartData = {
        categories: subjectMastery.map(item => item.subject) || [],
        series: [
          {
            name: '数量',
            data: subjectMastery.map(item => item.count),
          },
        ],
      }
    })
  },
  computed: {
    // 错题收录来源
    subjectType() {
      return this.detail.subjectType || []
    },
    // 错题收录科目
    subjectCuoti() {
      return this.detail.subjectCuoti || []
    },
    // 薄弱知识点科目数
    subjectknowledge() {
      return this.detail.subjectknowledge || []
    },
    // 薄弱知识点表格数据
    knowledges() {
      const { knowledges = [] } = this.detail
      return knowledges.map((item) => {
        return {
          name: item.name,
          subject: item.subject,
          chance: item.chance || '-',
          cuoti: item.cuoti,
        }
      })
    },
  },
  methods: {
    showColumnTooltip(e) {
      const index = e.currentIndex.index
      const { categories, series } = this.chartData
      const textList = []
      if (index > -1) {
        textList.push(...[{ text: `${categories[index]}：${series[0].data[index]}\r\r` }])
      }
      uCharts.instance[e.id].showToolTip(
        { changedTouches: [e.event] },
        { index, textList },
      )
    },
  },
}
</script>

<style lang="scss" scoped>
.summary {
  padding: 40rpx 30rpx 100rpx 30rpx;
  .common-title {
    font-size: 30rpx;
    font-weight: 500;
    color: #282423;
  }
  .banner {
    display: flex;
    justify-content: space-between;
    margin-bottom: 38rpx;
    &-item {
      width: 334rpx;
      height: 155rpx;
      padding: 14rpx 38rpx;
      background: #f2fffc;
      border: 2rpx solid #edf8f6;
      border-radius: 24rpx;
      &__title {
        font-size: 28rpx;
        font-weight: 500;
        color: #00C196;
        margin-bottom: 14rpx;
      }
      &__content {
        display: flex;
        justify-content: space-between;
        padding: 0 8rpx;
        .item {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          .common {
            font-size: 24rpx;
            font-weight: 500;
            color: #939393;
          }
          .count {
            margin-bottom: 10rpx;
            padding: 0 14rpx;
            font-weight: 500;
            text-align: right;
            color: #333333;
            text-align: center;
          }
        }
      }
    }
  }
  .static {
    margin-bottom: 44rpx;
    .common-title {
      margin-bottom: 18rpx;
      font-weight: 500;
    }
    &-content {
      width: 100%;
      height: 316rpx;
      border-radius: 20rpx;
    }
  }
  .collect {
    margin-bottom: 44rpx;
    .common-title {
      margin-bottom: 18rpx;
      font-weight: 500;
    }
    &-content {
      padding: 22rpx 0;
      border-radius: 20rpx;
      background: #f9f9f9;
      &__list {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        margin: 0 24rpx 30rpx 24rpx;
        .item {
          display: flex;
          align-items: center;
          .name {
            font-size: 28rpx;
            color: #333333;
            margin-right: 8rpx;
          }
          .count {
            font-size: 40rpx;
            font-weight: 500;
            color: #00C196;
          }
        }
      }
      &__sub {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        padding: 0 12rpx;
        .item {
          font-size: 28rpx;
          color: #333333;
          background: rgba($color: #e6e6e6, $alpha: 0.53);
          border-radius: 26rpx;
          padding: 6rpx 24rpx;
          margin-bottom: 22rpx;
        }
      }
      .empty {
        height: 0;
        width: 30%;
        padding: 0;
      }
    }
  }
  .knowledge {
    .common-title {
      margin-bottom: 12rpx;
      font-weight: 500;
    }
    &-subject {
      display: flex;
      flex-wrap: wrap;
      margin-bottom: 20rpx;
      &__item {
        font-size: 28rpx;
        color: #282423;
        margin: 0 24rpx 10rpx 0;
      }
    }
  }
}
</style>
