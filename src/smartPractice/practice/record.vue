<template>
  <view class="record">
    <template v-if="tableData && tableData.length">
      <view v-for="(v, i) in tableData" :key="i" class="table">
        <view class="tr">
          <view v-for="(item, index) in columns" :key="index" class="th">
            {{ item.name }}
          </view>
          <view class="th">
            操作
          </view>
        </view>
        <view class="tr">
          <view v-for="(it, ix) in columns" :key="ix" class="td" @click="jumpCard(v, it.key)">
            {{ v[it.key] }}
          </view>
          <view class="td">
            <view class="td-item" @click="handleReport(v)">
              查看报告
            </view>
          </view>
        </view>
      </view>
    </template>
    <Empty v-if="tableData && tableData.length === 0" margin-top="280rpx" />
  </view>
</template>

<script>
import empty from '../../components/empty.vue'
import { SmartSubject } from '@/enums'

export default {
  components: { Empty: empty },
  data() {
    return {
      options: {},
      columns: [
        { name: '时间', key: 'timeValue' },
        { name: '学科', key: 'subject' },
        { name: '得分率', key: 'rate' },
      ],
      tableData: null,
    }
  },
  async onLoad(options) {
    this.options = options
    this.getList()
  },
  methods: {
    handleReport(item) {
      const params = { practiceId: item.practiceId, time: item.time, subject: item.subject, from: 1 }
      uni.navigateTo({
        url: `/smartPractice/practice/report?${uni.$u.queryParams(params)}`,
      })
    },
    async getList() {
      const { examId } = this.options || {}
      const res = await uni.$http.get(`/v2/practices/specifics/finished-practice${uni.$u.queryParams({ examId })}`)
      const list = (res.data || []).flatMap(item => item.practices).sort((a, b) => b.time - a.time)
      this.tableData = list.map((item) => {
        return {
          ...item,
          timeValue: uni.$u.timeFormat(item.time, 'yyyy-mm-dd hh:MM:ss'),
          subject: SmartSubject[item.subject],
          rate: `${Math.round(item.rightCount / item.totalCount * 100)}%`,
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.record {
  background: #f6f6f6;
  padding: 40rpx;
  min-height: 100vh;
  .table {
    border: 1rpx solid #e7e7e7;
    overflow: hidden;
    margin-bottom: 20rpx;
    background: #ffffff;
    .tr {
      display: flex;
      border-bottom: 1rpx solid #e7e7e7;
      &:last-child {
        border-bottom: none;
      }
      .th, .td {
        flex: 1;
        font-size: 22rpx;
        padding: 15rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        border-right: 1rpx solid #e7e7e7;
        text-align: center;
        &:last-child {
          border-right: none;
        }
      }
      .th {
        color: #333333;
      }
      .td {
        color: #333333;
        &-item {
          padding: 4rpx;
          background: #ffba1d;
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
