<template>
  <view class="record" :class="{ none: !recordList.length }">
    <u-collapse v-if="recordList.length" :border="false" :value="collapseValue">
      <u-collapse-item v-for="(record, recordIndex) in recordList" :key="recordIndex" :name="recordIndex">
        <template #title>
          <view class="record-title">
            <image class="record-title__icon" src="../../static/export/edit.png" mode="widthFix" />
            <text class="record-title__text">
              {{ record.examName }}
            </text>
          </view>
        </template>
        <template #right-icon>
          <view>
            <u-icon name="arrow-right" size="30rpx" color="#333333" bold />
          </view>
        </template>
        <view class="record-list">
          <view v-for="(item, index) in record.list" :key="index" class="record-list__item">
            <image v-if="Number(item.status)" class="icon" :src="typePics[item.type] || '../../static/export/pdf_logo.png'" />
            <image v-else class="icon" src="../../static/export/pdf_export.png" />
            <view class="info">
              <view class="info-content">
                <view class="info-content__name">
                  <view class="title">
                    {{ item.typeName || '错题导出' }}
                  </view>
                  <view class="subject">
                    {{ subjects(item.papers) }}
                  </view>
                </view>
                <view v-if="Number(item.status)" class="info-content__btn">
                  <view class="open btn" @click="openPDF(item)">
                    打开
                  </view>
                  <view class="print btn" @click="printPDF(item)">
                    打印
                  </view>
                </view>
                <view v-else class="info-content__btn progress">
                  <image class="progress" src="../../static/export/progress.gif" />
                  <view class="text">
                    预计{{ durationFormat(item.duration) }}
                  </view>
                </view>
              </view>
              <view class="info-desc">
                {{ item.questionNum }}题 {{ $u.timeFormat(item.time, 'yyyy-mm-dd hh:MM') }}
              </view>
            </view>
            <view v-if="Number(item.status) && !Number(item.readStatus)" class="dot" />
          </view>
        </view>
      </u-collapse-item>
    </u-collapse>
    <Empty v-else />
  </view>
</template>

<script>
import empty from '../../components/empty.vue'
import { nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { Empty: empty },
  data() {
    return {
      recordList: [],
      collapseValue: [0],
      typePics: {
        1: require('../../static/export/correct_logo.png'),
        2: require('../../static/export/practice_logo.png'),
        3: require('../../static/export/interval_logo.png'),
      },
    }
  },
  computed: {
    subjects() {
      return (papers = []) => {
        return papers.map(v => v.subject.slice(0, 1)).join('/')
      }
    },
  },
  onLoad() {
    this.getRecord()
    this.refreshRecord()
  },
  methods: {
    durationFormat(duration) {
      const minute = Math.floor(duration / 60)
      const second = duration % 60
      return `${minute ? `${minute}分钟` : ''}${second ? `${second}秒` : ''}`
    },
    groupByExamId(list) {
      return list.reduce((prev, cur) => {
        const index = prev.findIndex(v => v.examId === cur.examId)
        if (index === -1) {
          prev.push({ examId: cur.examId, examName: cur.examName, collapse: !+cur.status, list: [cur] })
        }
        else {
          prev[index].collapse = prev[index].collapse || !+cur.status
          prev[index].list.push(cur)
        }
        return prev
      }, [])
    },
    getRecord() {
      nativeBridge.callHandler('readHistoryData', 'readHistoryData', (res) => {
        const list = JSON.parse(res || '[]')
        this.recordList = this.groupByExamId(list).sort((a, b) => Number.parseInt(b.examName) - Number.parseInt(a.examName))
        this.recordList.forEach((v, index) => v.collapse && this.collapseValue.push(index))
      })
    },
    refreshRecord() {
      nativeBridge.registerHandler('refreshHistoryData', () => { this.getRecord() })
    },
    openPDF(item) {
      nativeBridge.callHandler('openLocalPDF', JSON.stringify(item))
    },
    printPDF(item) {
      nativeBridge.callHandler('printLocalPDF', JSON.stringify(item))
    },
  },
}
</script>

<style lang="scss" scoped>
.record {
  min-height: 100vh;
  padding-bottom: 90rpx;
  background: #f6f6f6;
  &.none {
    padding-top: 280rpx;
    padding-bottom: 0;
  }
  ::v-deep .u-collapse-item {
    .u-cell__body {
      padding: 22rpx 28rpx !important;
      border-bottom: 1rpx solid #E6E6E6;
      background: #ffffff !important;
    }
    &__content__text {
      padding: 0 !important;
    }
  }
  &-title {
    display: flex;
    align-items: center;
    &__icon {
      width: 32rpx;
      height: 32rpx;
      margin-right: 8rpx;
    }
    &__text {
      font-size: 30rpx;
      color: #333333;
    }
  }
  &-list {
    background: #ffffff;
    border-bottom: 1rpx solid #E6E6E6;
    &__item {
      position: relative;
      display: flex;
      align-items: center;
      padding: 24rpx 28rpx;
      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 28rpx;
        right: 28rpx;
        height: 1rpx;
        background: #f6f6f6;
      }
      &:last-child {
        &::after {
          display: none;
        }
      }
      .icon {
        width: 84rpx;
        height: 110rpx;
        margin-right: 16rpx;
        flex-shrink: 0;
      }
      .info {
        flex: 1;
        &-content {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          &__name {
            flex: 1;
          }
          .title {
            font-size: 28rpx;
            color: #333333;
            margin-bottom: 4rpx;
          }
          .subject {
            font-size: 22rpx;
            color: #939393;
            margin-bottom: 2rpx;
          }
          &__btn {
            width: 240rpx;
            display: flex;
            align-items: center;
            justify-content: space-between;
            &.progress {
              width: auto;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              .progress {
                width: 122rpx;
                height: 8rpx;
                margin-bottom: 4rpx;
              }
              .text {
                font-size: 20rpx;
                color: #939393;
              }
            }
            .btn {
              width: 116rpx;
              height: 48rpx;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 28rpx;
            }
            .open {
              font-size: 28rpx;
              color: #ffba1d;
              border: 2rpx solid #ffba1d;
            }
            .print {
              color: #ffffff;
              font-size: 28rpx;
              font-weight: 500;
              background: linear-gradient(225deg,#ffd300, #ffba1d);
            }
          }
        }
        &-desc {
          font-size: 22rpx;
          color: #939393;
        }
      }
      .dot {
        position: absolute;
        left: 22rpx;
        top: 20rpx;
        width: 18rpx;
        height: 18rpx;
        background: #ff3232;
        border: 2rpx solid #ffffff;
        border-radius: 50%;
      }
    }
  }
}
</style>
