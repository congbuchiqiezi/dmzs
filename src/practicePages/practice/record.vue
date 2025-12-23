<template>
  <view class="record">
    <view class="tabs">
      <Tabs :list="books" :current="current" @change="subjectClick" />
    </view>
    <view class="record-content">
      <view v-if="practiceRecord.summary" class="record-content__info">
        <view class="info-item">
          <view class="info-item__title">
            <text class="active">
              {{ practiceRecord.summary.total }}
            </text>题
          </view>
          <view class="info-item__desc">
            练习题数
          </view>
        </view>
        <view class="info-item">
          <view class="info-item__title">
            <text class="active">
              {{ practiceRecord.summary.right }}
            </text>题
          </view>
          <view class="info-item__desc">
            答对题数
          </view>
        </view>
        <view class="info-item">
          <view class="info-item__title">
            <text class="active">
              {{ practiceRecord.summary.wrong }}
            </text>题
          </view>
          <view class="info-item__desc">
            答错题数
          </view>
        </view>
      </view>
      <view v-if="Object.keys(practiceRecord.list || {}).length" class="record-content__list">
        <view v-for="(item, key) in practiceRecord.list" :key="key" class="list-item">
          <view class="list-item__time">
            {{ key }}
          </view>
          <view v-for="(record, index) in item" :key="index" class="list-item__content" @click="singleReport(record.id)">
            <view class="tag">
              课程同步练
            </view>
            <view>
              <view class="name">
                {{ record.nodeName }}
              </view>
              <view class="desc">
                共{{ record.total }}题   答对{{ record.right }}题
              </view>
            </view>
            <view class="button">
              查看报告
            </view>
          </view>
        </view>
      </view>
      <Empty v-else margin-top="260rpx" />
    </view>
  </view>
</template>

<script>
import empty from '../../components/empty.vue'
import tabs from '../../components/tabs.vue'
import { isHFSParent, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { Empty: empty, Tabs: tabs },
  data() {
    return {
      current: 0,
      books: [],
      practiceRecord: {},
    }
  },
  computed: {
    book() {
      return this.books[this.current] || {}
    },
    isHFSParent() {
      return isHFSParent()
    },
  },
  onLoad(options) {
    this.current = Math.max(+options.current || 0, 0)
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('record', (data) => {
      this.books = data.books
      this.getRecord()
    })
  },
  methods: {
    subjectClick(e) {
      if (this.current === e.index)
        return
      this.current = e.index
      this.resetData()
    },
    // 获取练习记录
    async getRecord() {
      const res = await uni.$http.get(`/v3/practice/records?subject=${this.book.subject}`)
      this.practiceRecord = res.data
      this.practiceRecord.list = this.groupByTime(this.practiceRecord.list)
    },
    // 按照时间重新分组
    groupByTime(list) {
      return list.reduce((prev, cur) => {
        const time = uni.$u.timeFormat(cur.ctime, 'yyyy年mm月dd日')
        return { ...prev, [time]: [...(prev[time] || []), cur] }
      }, {})
    },
    resetData() {
      this.getRecord()
    },
    singleReport(id) {
      this.isHFSParent && nativeBridge.callHandler('commitPointsTask', JSON.stringify({ taskId: 9 })) // 成长任务2
      this.isHFSParent && nativeBridge.callHandler('commitPointsTask', JSON.stringify({ taskId: 21 })) // 每周任务
      return uni.navigateTo({
        url: `/practicePages/practice/singleReport?id=${id}`,
      })
    },
  },
}
</script>

<style lang="scss" scoped>
  .record {
    min-height: 100vh;
    .tabs {
      padding-left: 30rpx;
      border-bottom: 1rpx solid #E6E6E6;
    }
    &-content {
      padding: 24rpx 30rpx;
      &__info {
        background: #E2FFF9;
        border-radius: 20rpx;
        padding: 20rpx 74rpx;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 40rpx;
        .info-item {
          text-align: center;
          &__title {
            font-size: 28rpx;
            font-weight: 500;
            color: #00C196;
            margin-bottom: 10rpx;
            .active {
              font-size: 50rpx;
              margin-right: 10rpx;
            }
          }
          &__desc {
            font-size: 28rpx;
            color: #333333;
          }
        }
      }
      &__list {
        .list-item {
          margin-bottom: 30rpx;
          &__time {
            font-size: 24rpx;
            color: #333333;
            margin-bottom: 22rpx;
          }
          &__content {
            position: relative;
            background: #ffffff;
            border-radius: 16rpx;
            box-shadow: 0rpx 2rpx 18rpx 2rpx #f0f1f4;
            padding: 58rpx 35rpx 30rpx;
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20rpx;
            .tag {
              position: absolute;
              top: 0;
              left: 35rpx;
              background: #E2FFF9;
              border-radius: 0rpx 0rpx 10rpx 10rpx;
              padding: 4rpx 8rpx;
              font-size: 24rpx;
              color: #00C196;
            }
            .name {
              font-size: 28rpx;
              font-weight: 500;
              color: #282423;
              margin-bottom: 14rpx;
            }
            .desc {
              font-size: 24rpx;
              color: #939393;
            }
            .button {
              width: 137rpx;
              height: 52rpx;
              font-size: 24rpx;
              color: #ffffff;
              display: flex;
              justify-content: center;
              align-items: center;
              background: #00C196;
              border-radius: 26rpx;
            }
          }
        }
      }
    }
  }
</style>
