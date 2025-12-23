<template>
  <view class="home">
    <!-- 顶部功能区 -->
    <view class="operation">
      <view class="photo" @click="handlePhoto">
        <image class="photo-bgc" src="../static/photoBgc.png" mode="widthFix" />
      </view>
    </view>
    <view class="summary">
      <!-- 错题消除、学习小结 -->
      <view class="topic" @click="summaryJump">
        <view class="topic-size">
          <view class="wapper">
            <view class="header">
              <view class="left" />
              <view class="title">
                错题消除
              </view>
              <u-icon class="subtitle-icon" name="arrow-right" color="#333333" size="11" />
            </view>
            <view class="content">
              <view class="left common">
                <view class="name">
                  总计
                </view>
                <view class="num">
                  {{ detail.masterTotal || 0 }}
                  <view class="unit">
                    题
                  </view>
                </view>
              </view>
              <view class="right common">
                <view class="name">
                  本月
                </view>
                <view class="num">
                  {{ detail.masterMonth || 0 }}
                  <view class="unit">
                    题
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
        <view class="topic-line" />
        <view class="topic-size">
          <view class="wapper">
            <view class="header">
              <view class="left" />
              <view class="title">
                学习小结({{ detail.month || currentMonth }}月)
              </view>
              <u-icon class="subtitle-icon" name="arrow-right" color="#333333" size="11" />
            </view>
            <view class="content">
              <view class="left common">
                <view class="name">
                  收录错题
                </view>
                <view class="num">
                  {{ detail.totalMonth || 0 }}
                  <view class="unit">
                    题
                  </view>
                </view>
              </view>
              <view class="right common">
                <view class="name">
                  复习
                </view>
                <view class="num">
                  {{ detail.practiceMonth || 0 }}
                  <view class="unit">
                    题
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <!-- 通知 -->
      <view class="message">
        <view class="message-common" @click="recordJump">
          <image class="message-common__icon" src="../static/record.png" />
          <view class="message-common-title">
            错题复习记录
          </view>
          <view v-if="detail.markingTodo" class="message-common-sub">
            <image class="icon" />共有{{ detail.markingTodo }}次复习待批改
          </view>
          <u-icon class="message-common-arrow" name="arrow-right" color="#00C196" size="15" />
        </view>
      </view>
    </view>
    <!-- 错题汇总 -->
    <view class="collect">
      <view class="header">
        <view class="header-title">
          错题汇总
        </view>
        <view v-if="gradesColumns[0] && gradesColumns[0].length" class="header-grade" @click="show = true">
          年级：{{ grade }}
          <image class="icon" src="../static/downMore.png" mode="widthFix" />
          <u-picker
            :show="show" confirm-color="#00C196" :columns="gradesColumns" :default-index="gradeIndex"
            @confirm="confirm" @cancel="show = false" @click.stop
          />
        </view>
      </view>
      <view class="subject">
        <view v-for="item in subjectList" :key="item.subject" class="subject-item" @click="subjectWrongList(item)">
          <image class="icon" :src="item.icon" mode="widthFix" :class="item.customClass" />
          <view class="subject-item-content">
            <view class="name">
              {{ item.subject }}
            </view>
            <view class="count">
              {{ item.count || 0 }}题
            </view>
          </view>
        </view>
        <view class="subject-item recycle" @click="handleRecycle">
          <image class="icon" src="../static/recycle.png" mode="widthFix" />
          <view class="subject-item-content">
            <view class="name">
              回收站
            </view>
            <view class="count">
              {{ detail.masterTotal || 0 }} 题
            </view>
          </view>
        </view>
        <view class="empty" />
      </view>
    </view>
    <!-- 广告位 -->
    <u-swiper
      v-if="isHFSParent && adsList.length" height="160rpx" :list="adsList" key-name="picUrl" indicator
      indicator-mode="dot" @click="clickSwiper"
    />
    <!-- 好分数AI错题本 -->
    <view class="book" :class="{ student: !isHFSParent || !adsList.length }">
      <!-- <view class="book-header">
        <view class="book-header-title">好分数AI错题本</view>
      </view> -->
      <!-- <view class="book-flow">
        <image class="pic" src="../static/flow1.png" mode="widthFix" />
      </view> -->
    </view>
    <view v-if="!isMember && (isHFSParent || isMiniprogram)" class="btns">
      <view class="member" @click="handleMember">
        开通会员，享受更多特权
      </view>
    </view>
  </view>
</template>

<script>
import { SubjectImgArr, allGrade } from '../constants/enum'
import { isHFSApp, isHFSParent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      subjectList: SubjectImgArr.slice(0, 10),
      allGrade: [...allGrade], // 年级下拉数据
      grade: '',
      gradeIndex: [], // 默认年级下拉索引
      gradesColumns: [allGrade],
      show: false,
      detail: {},
      currentMonth: '',
      isGetOverview: false,
      adsList: [],
    }
  },
  computed: {
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    linkedStudent() {
      return this.userInfo.linkedStudent || {}
    },
    isMember() {
      return this.userInfo.isMember
    },
    isHFSApp() {
      return isHFSApp()
    },
    isHFSParent() {
      return isHFSParent()
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  async onLoad() {
    // isHFSParent && this.getAdvert()
    this.currentMonth = new Date().getMonth() + 1
    this.isMember && await this.syncData()
    this.isGetOverview = true
  },
  onShow() {
    this.isGetOverview && this.getOverview()
  },
  methods: {
    // 获取智能营销广告
    getAdvert() {
      const { grade, schoolId: schoolid } = this.studentInfo
      const { userId: userid, userTag } = this.userInfo
      const url = `${feConfig.api.znyx}/api/ads/user/plan/list-v2`
      const params = {
        grade,
        project_id: feConfig.parentProId,
        schoolid,
        slot_id: feConfig.cuotiSlotId,
        user_tag: userTag,
        userid,
      }
      uni.$http.get(url, params).then((res) => {
        this.adsList = res.data
      })
    },
    clickSwiper(index) {
      const data = this.adsList[index]
      if (!data)
        return null
      nativeBridge.callHandler('adJump', JSON.stringify(data))
    },
    async syncData() {
      try {
        await uni.$http.post('/v3/cuoti/exam', {}, { custom: { loadingText: '正在同步错题' }, timeout: 30000 })
      }
      catch {
        uni.hideLoading()
      }
      this.getOverview()
    },
    handleMember() {
      if (this.isHFSApp) {
        const eventId = 'aictb_sy_kthy_pay'
        const params = JSON.stringify({ mode: 2, target: 8, eventId, data: { eventId } })
        return nativeBridge.callHandler('adJump', params)
      }
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
    handlePhoto() {
      // if (!isHFSApp()) {
      //   return uni.showToast({ title: '请前往APP端拍错题', icon: 'none' })
      // }
      // const params = JSON.stringify({ mode: 2, target: 44 })
      // nativeBridge.callHandler('adJump', params)
    },
    // AI错题本概览
    async getOverview() {
      const res = await uni.$http.get('/v3/cuoti/overview', {}, { custom: { loading: false } })
      this.detail = res.data
      if (!this.grade) {
        const { grade = '' } = this.linkedStudent
        const exitGrade = grade && this.allGrade.includes(grade)
        this.grade = exitGrade ? grade : this.allGrade[0]
        getApp().globalData.grade = this.grade
        this.gradeIndex = exitGrade ? [this.allGrade.indexOf(grade)] : [0]
      }
      this.getSubject()
    },
    // 错题汇总
    async getSubject() {
      const res = await uni.$http.get(`/v3/cuoti/subject?grade=${this.grade}`, {}, { custom: { loading: false } })
      const { subjects = [] } = res.data
      this.subjectList = this.mergeSubjectArr(SubjectImgArr, subjects)
      getApp().globalData.allSubjects = this.subjectList
    },
    summaryJump() {
      uni.navigateTo({
        url: '/questionPages/question/summary',
        success: (res) => {
          res.eventChannel.emit('detail', { detail: this.detail })
        },
      })
    },
    recordJump() {
      uni.navigateTo({ url: '/questionPages/question/record' })
    },
    handleRecycle() {
      uni.navigateTo({ url: '/questionPages/question/recycleList' })
    },
    // 年级弹出框确定
    confirm(e) {
      const { value } = e
      this.grade = value[0]
      this.show = false
      getApp().globalData.grade = this.grade
      this.getSubject()
    },
    // 错题汇总-学科点击
    subjectWrongList(item) {
      uni.navigateTo({ url: `/questionPages/question/questionList?subject=${item.subject}&grade=${this.grade}` })
    },
    // 合并科目图片、错题数
    mergeSubjectArr(arr1 = [], arr2 = []) {
      return arr2.map((item) => {
        const subjectItem = arr1.find(v => v.subject === item.subject)
        return {
          ...item,
          customClass: subjectItem ? (subjectItem.customClass ? subjectItem.customClass : '') : arr1[arr1.length - 1].customClass,
          icon: subjectItem ? subjectItem.icon : arr1[arr1.length - 1].icon,
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.home {
  min-height: 100vh;
  background: #f6f6f6;
  padding: 0 0 128rpx;

  .operation {
    display: flex;
    width: 100%;
    background: linear-gradient(180deg, #ffffff 34%, rgba(255, 255, 255, 0.00));
    margin-bottom: 25rpx;
    padding: 28rpx 28rpx 0 28rpx;

    .photo {
      width: 694rpx;
      height: 212rpx;
      position: relative;

      &-bgc {
        width: 100%;
      }

      &-content {
        position: absolute;
        top: 214rpx;
        left: 64rpx;
        font-weight: 500;
        font-size: 30rpx;
        color: #604a22;
        text-align: center;
      }
    }
  }

  .summary {
    margin: 0 28rpx;
    height: 256rpx;
    background: #ffffff;
    border-radius: 24rpx;
  }

  .topic {
    display: flex;
    justify-content: space-between;
    align-items: center;

    &-size {
      width: 336rpx;
      height: 188rpx;
      padding: 22rpx 31rpx 0 31rpx;
      position: relative;

      .wapper {
        .header {
          display: flex;
          align-items: center;

          .left {
            width: 6rpx;
            height: 26rpx;
            background: #00c196;
            border-radius: 4rpx;
          }

          .title {
            font-size: 28rpx;
            font-weight: 500;
            color: #333333;
            margin-left: 13rpx;
            margin-right: 11rpx;
          }

          .right {
            margin-left: 11rpx;
            width: 11rpx;
            height: 11rpx;
          }
        }

        .content {
          display: flex;
          align-items: center;
          justify-content: space-around;

          .common {
            min-width: 110rpx;

            .num {
              padding-top: 4rpx;
              font-size: 32rpx;
              font-weight: 500;
              color: #333333;
              line-height: 44rpx;
              display: flex;
              align-items: baseline;

              .unit {
                padding-left: 4rpx;
                font-size: 22rpx;
                line-height: 32rpx;
                color: #333333;
              }
            }

            .name {
              font-size: 24rpx;
              font-weight: 500;
              width: 96rpx;
              padding-top: 24rpx;
              color: #939393;
              line-height: 34rpx;
            }
          }
        }
      }

      &:last-child {
        margin-bottom: 0;
      }
    }

    &-line {
      width: 2rpx;
      height: 138rpx;
      margin-top: 10rpx;
      border: 1rpx solid #eeeeee;
    }
  }

  .message {
    margin: 0 8rpx 8rpx 8rpx;
    height: 60rpx;
    background: #EFFFFB;
    border-radius: 24rpx;
    padding: 10rpx 22rpx;

    &-common {
      position: relative;
      display: flex;
      align-items: center;

      &__icon {
        width: 24rpx;
        height: 28rpx;
      }

      &-title {
        margin-left: 12rpx;
        width: 180rpx;
        font-size: 28rpx;
        font-weight: 500;
        color: #00C196;
      }

      &-sub {
        display: flex;
        align-items: center;
        margin-left: 25rpx;
        font-size: 24rpx;
        opacity: 0.6;
        color: #00C196;

        .icon {
          width: 24rpx;
          height: 19rpx;
          margin-right: 17rpx;
        }
      }

      &-arrow {
        width: 20rpx;
        position: absolute;
        top: 50%;
        right: 20rpx;
        transform: translateY(-50%);
      }
    }

    &-week {
      margin-bottom: 18rpx;
    }
  }

  .collect {
    margin: 24rpx 28rpx;
    padding: 28rpx 28rpx 34rpx;
    height: 934rpx;
    background: #ffffff;
    border-radius: 24rpx;

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 36rpx;

      &-title {
        font-size: 32rpx;
        font-weight: 500;
        color: #333333;
      }

      &-grade {
        display: flex;
        font-size: 28rpx;
        color: #939393;
        height: 40rpx;
        white-space: nowrap;

        .icon {
          margin-left: 10rpx;
          margin-top: 14rpx;
          width: 16rpx;
          height: 16rpx;
        }
      }
    }

    .subject {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;

      &-item {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 196rpx;
        height: 184rpx;
        margin-bottom: 20rpx;
        background: #f6f6f6;
        border-radius: 24rpx;
        .icon {
          width: 64rpx;
          height: 64rpx;
        }

        &-content {
          margin-top: 12rpx;
          text-align: center;

          .name {
            font-size: 32rpx;
            color: #333333;
          }

          .count {
            font-size: 24rpx;
            color: #939393;
          }
        }

        &:last-child {
          margin-bottom: 0;
        }
      }
    }

    .recycle {

      .icon {
        width: 64rpx;
        height: 64rpx;
      }
    }

    .empty {
      width: 214rpx;
      height: 0;
    }
  }

  .book {
    margin-top: 20rpx;

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 40rpx;

      &-title {
        font-size: 34rpx;
        font-weight: 500;
        color: #282423;
      }
    }

    &-flow {
      .pic {
        width: 100%;
      }
    }
  }

  .student {
    margin-top: 10rpx;
  }

  .btns {
    position: fixed;
    bottom: 0;
    left: 0;
    padding: 20rpx 30rpx;
    width: 100%;
    background-color: #ffba1d;

    .member {
      width: 100%;
      height: 64rpx;
      // background: url('../static/member.png') no-repeat;
      // background-size: 100% 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      // font-weight: 500;
      color: #333;
    }
  }
}
</style>
