<template>
  <view class="knowledge">
    <!-- 注册率查询区域 -->
    <view class="register-rate-section">
      <view class="section-title">用户注册率查询</view>
      <view class="selector-container">
        <view class="selector-item">
          <view class="selector-label">选择学校</view>
          <picker :value="schoolIndex" :range="schoolList" range-key="name" @change="onSchoolChange">
            <view class="picker">
              {{ schoolIndex > -1 ? schoolList[schoolIndex].name : '请选择学校' }}
              <text class="iconfont icon-arrow-down" />
            </view>
          </picker>
        </view>
        <view v-if="gradeList.length > 0" class="selector-item">
          <view class="selector-label">选择年级</view>
          <picker :value="gradeIndex" :range="gradeList" range-key="grade" @change="onGradeChange">
            <view class="picker">
              {{ gradeIndex > -1 ? gradeList[gradeIndex].grade : '请选择年级' }}
              <text class="iconfont icon-arrow-down" />
            </view>
          </picker>
        </view>
      </view>
      <view v-if="selectedGrade" class="rate-display">
        <view class="rate-item">
          <view class="rate-label">学校名称</view>
          <view class="rate-value">{{ selectedSchool.name }}</view>
        </view>
        <view class="rate-item">
          <view class="rate-label">年级</view>
          <view class="rate-value">{{ selectedGrade.grade }}</view>
        </view>
        <view class="rate-item">
          <view class="rate-label">家长注册率</view>
          <view class="rate-value highlight">{{ selectedGrade.parentRate }}</view>
        </view>
        <view class="rate-item">
          <view class="rate-label">总人数</view>
          <view class="rate-value">{{ selectedGrade.total }}</view>
        </view>
        <view class="rate-item">
          <view class="rate-label">已注册家长数</view>
          <view class="rate-value">{{ selectedGrade.parent }}</view>
        </view>
      </view>
    </view>

    <!-- 原有的交易订单表格 -->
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
      // 注册率查询相关数据
      schoolList: [],
      schoolIndex: -1,
      gradeList: [],
      gradeIndex: -1,
      selectedSchool: null,
      selectedGrade: null,
      bindInfoData: [],
    }
  },
  onLoad() {
    this.getExamTrans()
    this.getBindInfo()
  },
  methods: {
    async getExamTrans() {
      const res = await uni.$http.get(`/v2/payments/goods/hfb-exams-trans`)
      const { data = [] } = res
      this.tableData = data.map(item => ({
        ...item,
        time: uni.$u.timeFormat(item.time, 'yyyy-mm-dd hh:MM:ss'),
      }))
    },
    // 获取注册率数据
    async getBindInfo() {
      try {
        // 直接访问完整URL，实时获取数据
        const res = await uni.request({
          url: 'https://grayhfs-be.yunxiao.com/v2/students/bind-info?examId=2431628',
          method: 'GET',
        })
        if (res.data && res.data.code === 0 && res.data.data) {
          this.bindInfoData = res.data.data
          this.schoolList = res.data.data
        }
      }
      catch (error) {
        console.error('获取注册率数据失败', error)
        uni.showToast({
          title: '获取数据失败',
          icon: 'none',
        })
      }
    },
    // 学校选择变化
    onSchoolChange(e) {
      const index = Number(e.detail.value)
      this.schoolIndex = index
      this.selectedSchool = this.schoolList[index]

      // 重置年级选择
      this.gradeIndex = -1
      this.selectedGrade = null

      // 设置年级列表
      if (this.selectedSchool && this.selectedSchool.grades) {
        this.gradeList = this.selectedSchool.grades
      }
      else {
        this.gradeList = []
      }
    },
    // 年级选择变化
    onGradeChange(e) {
      const index = Number(e.detail.value)
      this.gradeIndex = index
      this.selectedGrade = this.gradeList[index]
    },
  },
}
</script>

<style lang="scss" scoped>
.knowledge {
  min-height: 100vh;
  background-color: #f6f6f6;
  padding-bottom: 160rpx;

  // 注册率查询区域样式
  .register-rate-section {
    margin: 24rpx 30rpx;
    background: #ffffff;
    border-radius: 24rpx;
    padding: 30rpx;

    .section-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333333;
      margin-bottom: 30rpx;
      padding-left: 12rpx;
      border-left: 6rpx solid #00C196;
    }

    .selector-container {
      display: flex;
      gap: 20rpx;
      margin-bottom: 30rpx;

      .selector-item {
        flex: 1;

        .selector-label {
          font-size: 26rpx;
          color: #666666;
          margin-bottom: 12rpx;
        }

        .picker {
          background: #f8f8f8;
          border-radius: 12rpx;
          padding: 20rpx 24rpx;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 28rpx;
          color: #333333;

          .iconfont {
            font-size: 24rpx;
            color: #999999;
          }
        }
      }
    }

    .rate-display {
      background: #f8f8f8;
      border-radius: 12rpx;
      padding: 24rpx;

      .rate-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16rpx 0;
        border-bottom: 1rpx solid #eeeeee;

        &:last-child {
          border-bottom: none;
        }

        .rate-label {
          font-size: 26rpx;
          color: #666666;
        }

        .rate-value {
          font-size: 28rpx;
          color: #333333;
          font-weight: 500;

          &.highlight {
            color: #00C196;
            font-size: 32rpx;
            font-weight: bold;
          }
        }
      }
    }
  }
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
