<template>
  <view class="knowledge">
    <view class="knowledge-content">
      <view class="knowledge-content__sub">
        <view class="icon" />共计{{ tableData.length }}个交易订单
      </view>
      <view class="knowledge-content__table">
        <view class="tr">
          <view v-for="(item, index) in columns" :key="index" class="th" :style="{ width: item.width }">
            {{ item.name }}
          </view>
        </view>
        <view style="display: inline-block; width: 100%">
          <view v-for="(item, index) in tableData" :key="index" class="tr">
            <view v-for="(it, ix) in columns" :key="ix" class="td">
              <view class="text">
                {{ item[it.key] }}
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      total: 0,
      current: 0,
      curSubject: {},
      tableData: [],
      knowledges: [],
      columns: [
        { name: '学校', key: 'schoolName' },
        { name: '学校ID', key: 'school_id' },
        { name: '姓名', key: 'name' },
        { name: '年级', key: 'grade' },
        { name: '班级', key: 'class_name' },
        { name: '金额', key: 'amount' },
        { name: '购买时间', key: 'time' },
        { name: '关联考试ID', key: 'exam_id' },
      ],
      loading: false,
    }
  },
  onLoad() {
    this.getExamTrans()
  },
  methods: {
    async getExamTrans() {
      // 始终返回空数据
      this.tableData = []
    },
  },
}
</script>

<style lang="scss" scoped>
.knowledge {
  min-height: 100vh;
  background-color: #f6f6f6;
  padding-bottom: 160rpx;
  &-tabs {
    background: #ffffff;
    border-radius: 0 0 24rpx 24rpx;
    padding: 0 20rpx;
  }
  &-content {
    margin: 24rpx 30rpx 80rpx;
    background: #ffffff;
    border-radius: 24rpx;
    padding: 24rpx 30rpx;
    &__sub {
      display: flex;
      align-items: center;
      font-size: 26rpx;
      color: #333333;
      margin-bottom: 20rpx;
      .icon {
        width: 18rpx;
        height: 18rpx;
        background: #00C196;
        border-radius: 50%;
        margin-right: 10rpx;
      }
    }
    &__table {
      border-radius: 24rpx;
      overflow: visible;
      margin-bottom: 24rpx;
      .tr {
        display: flex;
        &:nth-child(2n) {
          background: #ffffff;
        }
        &:nth-child(2n - 1) {
          background: #f8f8f8;
        }
      }
      .th, .td {
        flex: 1;
        padding: 15rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 66rpx;
        background: none;
        width: 25%;
        .text {
          text-overflow: ellipsis;
          overflow: hidden;
          white-space: nowrap;
        }
      }
      .th {
        font-size: 22rpx;
        color: #939393;
      }
      .td {
        color: #333333;
        font-size: 24rpx;
        .icon {
          width: 28rpx;
          height: 28rpx;
          margin-right: 4rpx;
          &:last-child {
            margin-right: 0;
          }
        }
      }
    }
  }
}
</style>
