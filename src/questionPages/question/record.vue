<template>
  <view class="record">
    <view class="tabs">
      <Tabs :list="allSubjects" :current="current" @change="subjectClick" />
    </view>
    <view v-if="list.length">
      <view v-for="v in list" :key="v.time" class="list">
        <view class="title">
          {{ v.time }}
        </view>
        <view v-for="item in v.list" :key="item.pid" class="list-item">
          <view class="list-item__content">
            <view class="tag">
              {{ item.type === "online" ? '在线练习' : '导出打印' }}
            </view>
            <view class="detail">
              <view class="common sum">
                {{ `共${item.total}题` }}
              </view>
              <view v-if="item.status !== 0" class="common">
                {{ `答对${item.right}题 / 错 ${item.wrong} 题` }}
              </view>
            </view>
          </view>
          <view class="list-item__btns">
            <view v-if="item.status === 1" class="btn" @click="reportJump(item)">
              查看报告
            </view>
            <view v-if="item.status === 0" class="btn" @click="reviewJump(item)">
              去批改
            </view>
          </view>
        </view>
      </view>
    </view>
    <Empty v-else margin-top="260rpx" />
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import empty from '../../components/empty.vue'

export default {
  components: { Tabs: tabs, Empty: empty },
  data() {
    return {
      allSubjects: getApp().globalData.allSubjects,
      current: 0,
      list: [],
      subject: '',
    }
  },
  onLoad() {
    this.subject = this.allSubjects[this.current].subject
  },
  onShow() {
    this.getList()
  },
  methods: {
    async getList() {
      const res = await uni.$http.get(`/v3/cuoti/paper/list?subject=${this.subject}`)
      const list = res.data || []
      // 根据list里的time字段，对list进行分组
      const map = {}
      list.forEach((item) => {
        const time = uni.$u.timeFormat(item.time, 'yyyy年mm月dd日')
        if (!map[time])
          map[time] = []
        map[time].push(item)
      })
      this.list = Object.keys(map).map(key => ({ time: key, list: map[key] }))
    },
    // 查看报告
    reportJump(item) {
      uni.navigateTo({ url: `/practicePages/practice/singleReport?id=${item.pid}&type=record&title=错题复习报告` })
    },
    // 去批改
    reviewJump(item) {
      uni.navigateTo({
        url: `/questionPages/question/review?type=record&subject=${this.subject}&pid=${item.pid}`,
      })
    },
    subjectClick({ subject }) {
      this.subject = subject
      this.getList(subject)
    },
  },
}
</script>

<style lang="scss" scoped>
.record {
  padding: 0 30rpx 100rpx 30rpx;
  .list {
    .title {
      font-size: 24rpx;
      color: #333333;
      margin: 36rpx 0;
    }
    &-item {
      display: flex;
      justify-content: space-between;
      border-radius: 16rpx;
      box-shadow: 0 2rpx 18rpx 2rpx #f0f1f4;
      padding: 0 36rpx;
      margin-bottom: 27rpx;
      &__content{
        font-size: 0;
        .tag {
          display: inline-block;
          padding: 2rpx 10rpx 4rpx 10rpx;
          background: #E7FFFA;
          border-radius: 0 0 13rpx 13rpx;
          margin-bottom: 24rpx;
          font-size: 28rpx;
          color: #00C196;
        }
        .detail {
          display: flex;
          align-items: center;
          font-size: 26rpx;
          color: #333333;
          margin-bottom: 30rpx;
          .common {
            font-size: 26rpx;
            color: #333333;
          }
          .sum {
            margin-right: 20rpx;
          }
        }
      }
      &__btns {
        display: flex;
        align-items: center;
        .btn {
          padding: 10rpx 18rpx;
          background: #00C196;
          border-radius: 26rpx;
          font-size: 24rpx;
          color: #ffffff;
          min-width: 137rpx;
          text-align: center;
        }
      }
    }
  }
}
</style>
