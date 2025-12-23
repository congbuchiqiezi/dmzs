<template>
  <view class="subtopic">
    <view class="subtopic-content">
      <view class="subtopic-content__table">
        <ITable :columns="columns" :data="tableData" />
      </view>
    </view>
  </view>
</template>

<script>
import iTable from '../../../uni_modules/yjj-fe-uni-module/components/i-table.vue'

export default {
  components: { ITable: iTable },
  props: {
    examId: {
      type: String,
      default: '',
    },
    current: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      questions: [],
      columns: [
        { name: '题号', key: 'name' },
        { name: '总分', key: 'manfen' },
        { name: '得分', key: 'scoreS' },
        { name: '作答', key: 'my_answer' },
      ],
      bgColor: 'transparent',
    }
  },
  computed: {
    tableData() {
      return this.current
        ? this.current.map((item) => {
            const { name = '-', manfen = '-', scoreS = '-', my_answer = '-' } = item
            return { name, manfen, scoreS, my_answer }
          })
        : []
    },
  },
}
</script>

<style lang="scss" scoped>
.subtopic {
  &-content {
    width: 100%;
    position: relative;
    &__table {
      padding: 0 28rpx 28rpx;
      ::v-deep .table {
        border: none;
        border-radius: 16rpx;
        .tr {
          border: none;
          &:nth-child(2n) {
            background: #ffffff;
          }
          &:nth-child(2n - 1) {
            background: #f8f8f8;
          }
        }
        .th, .td {
          min-height: 66rpx !important;
          border: none !important;
          padding: 0 !important;
          font-size: 22rpx !important;
          color: #939393 !important;
          background: none !important;
          text-align: center;
        }
        .td {
          font-size: 26rpx !important;
          color: #333333 !important;
          font-weight: 500;
        }
      }
    }
  }
  &-bg {
    width: 100%;
    position: absolute;
    top: 0;
    left: 0;
  }
}
</style>
