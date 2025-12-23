<template>
  <view class="course">
    <!-- <u-navbar :height="navbarHeight" placeholder>
      <template #left> -->
    <view class="navbar-left" @click="gradeClick">
      <view class="navbar-left__grade">
        {{ profile.grade || '选择年级' }}
        <image class="icon" src="../static/course/downMore.png" mode="widthFix" />
      </view>
      <view class="navbar-left__text">
        版本教材
      </view>
    </view>
    <!-- </template>
    </u-navbar> -->
    <view class="course-content">
      <!-- #ifdef MP-WEIXIN -->
      <!-- <AdSwiper height="234rpx" :list="adsList" key-name="picUrl" /> -->
      <!-- #endif -->
      <!-- #ifdef H5 -->
      <!-- <u-swiper :list="adsList" height="234rpx" key-name="picUrl" indicator indicator-mode="dot" @click="clickSwiper" /> -->
      <!-- #endif -->
      <view class="course-content__type">
        <u-grid :border="false" :col="Math.max(4, types.length)">
          <u-grid-item v-for="(item, index) in types" :key="index" @click="clickType(item)">
            <view class="type-item">
              <image class="icon" :src="typesIcon[item.type] || typesIcon[0]" />
              <text class="text">
                {{ item.type_name }}
              </text>
            </view>
          </u-grid-item>
        </u-grid>
      </view>
      <view class="list-title">
        正在看
      </view>
    </view>
    <view class="course-content__list">
      <view v-if="Object.keys(courseList).length" class="course-list">
        <view v-for="(item, index) in courseList" :key="index" class="course-list__item" @click="toDetail(item, index)">
          <image class="pic" :src="item.pack_imgurl" />
          <view class="info">
            <view class="title txt-cut">
              {{ item.pack_name }}
            </view>
            <view class="lecturer one-txt-cut">
              讲师：{{ item.teachers }}
            </view>
            <view class="desc">
              <view>
                共<text class="active">
                  {{ item.section_num }}
                </text>节课
              </view>
              <view class="study">
                {{ item.visit_count }}人已学习
              </view>
            </view>
          </view>
        </view>
      </view>
      <view v-else class="course-empty">
        <image class="course-empty__img" :src="`${resourceUrl}empty.png`" />
        <view class="course-empty__text">
          暂无观看记录~
        </view>
        <view class="course-empty__btn" @click="toStudy">
          去学习
        </view>
      </view>
    </view>
  </view>
</template>

<script>
// #ifdef MP-WEIXIN
// import adSwiper from '../../../../components/adSwiper.vue'
// #endif
import { isHFSParent, isHarmony, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  // #ifdef MP-WEIXIN
  // components: { AdSwiper: adSwiper },
  // #endif
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/common/images/`,
      userInfo: {},
      adsList: [], // 广告列表
      profile: {},
      courseOption: [],
      courseList: {},
      typesIcon: {
        0: require('../static/course/tongbu.png'),
        1: require('../static/course/tongbu.png'),
        28: require('../static/course/fuxi.png'),
        5: require('../static/course/tongbu.png'),
        6: require('../static/course/zhuanti.png'),
        29: require('../static/course/zhuanqu.png'),
        31: require('../static/course/yuxi.png'),
        32: require('../static/course/zhuanqu.png'),
      },
    }
  },
  computed: {
    isLogin() {
      return !!this.userInfo.userId
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    grades() {
      const { grade, period } = this.profile
      return this.courseOption.find(v => v.grade_name === grade || v.grade_name === period) || {}
    },
    types() {
      const { types = [] } = this.grades
      return types
    },
    navbarHeight() {
      let height = 44
      // #ifdef H5
      isHarmony() && (height = 82)
      // #endif
      return height
    },
    prefix() {
      let prefix = '/v1/be-proxy'
      // #ifdef H5
      prefix = feConfig.api.hfs || ''
      // #endif
      return prefix
    },
    projectId() {
      let projectId = feConfig.bannerProjectId
      // #ifdef H5
      projectId = isHFSParent() ? feConfig.parentProId : feConfig.studentProId
      // #endif
      return projectId
    },
    slotId() {
      let slotId = feConfig.courseBannerSlotId
      // #ifdef H5
      slotId = isHFSParent() ? feConfig.parentCourseSlotId : feConfig.studentCourseSlotId
      // #endif
      return slotId
    },
  },
  async onLoad() {
    this.userInfo = uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    // this.getAdvert()
    await this.getPersonalSetting()
    await this.getCourseOption()
  },
  onShow() {
    this.courseList = uni.getStorageSync('courseCache') || {}
  },
  methods: {
    // 获取智能营销广告
    getAdvert() {
      const { grade, schoolId: schoolid } = this.studentInfo
      const { userId: userid, userTag } = this.userInfo
      const url = `${feConfig.api.znyx}/api/ads/user/plan/list-v2`
      const params = {
        grade,
        project_id: this.projectId,
        schoolid,
        slot_id: this.slotId,
        user_tag: userTag,
        userid,
      }
      uni.$http.get(url, params).then((res) => {
        this.adsList = res.data
      })
    },
    // 获取个人设置（区域年级教材）
    async getPersonalSetting() {
      try {
        const res = await uni.$http.get(`${this.prefix}/tiku_api_proxy/v1/books/profile`, {}, { custom: { error: false } })
        const { book_profile: profile = {} } = res.data
        this.profile = profile
      }
      catch (err) {
        this.profile = { grade: '初一', period: '初中' }
        return uni.$u.toast(err.msg || '获取个人设置失败')
      }
    },
    // 获取课程配置
    async getCourseOption() {
      const res = await uni.$http.get(`${this.prefix}/api/v4/micro-course/pack/options`)
      this.courseOption = res.data
    },
    profileChange(data) {
      this.profile = data.profile
    },
    gradeClick() {
      let url = '/pages/edit/editInfo'
      // #ifdef MP-WEIXIN
      if (!this.isLogin)
        return uni.redirectTo({ url: feConfig.login })
      url = `/pages/browser/browser?url=${encodeURIComponent(`${feConfig.mobileUrl}${url}`)}`
      // #endif
      return uni.navigateTo({
        url: `${url}?back=true`,
        events: {
          profileChange: this.profileChange,
        },
      })
    },
    clickSwiper(index) {
      // #ifdef H5
      nativeBridge.callHandler('adJump', JSON.stringify(this.adsList[index]))
      // #endif
    },
    clickType(item) {
      return uni.navigateTo({
        url: '/uni_modules/yjj-fe-uni-module/coursePages/list/list',
        events: {
          profileChange: this.profileChange,
        },
        success: (res) => {
          res.eventChannel.emit('courseSend', { ...item, grade: this.grades.grade, profile: this.profile })
        },
      })
    },
    toDetail(item, index) {
      uni.navigateTo({
        url: `/uni_modules/yjj-fe-uni-module/coursePages/detail/detail?pack_id=${item._id}&subject=${index}`,
      })
    },
    toStudy() {
      if (!this.isLogin)
        return uni.redirectTo({ url: feConfig.login })
      return this.clickType(this.types[0])
    },
  },
}
</script>

<style lang="scss" scoped>
.course {
  min-height: 100vh;
  background: #f6f6f6;

  .navbar-left {
    background: #fff;
    height: 84rpx;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 28rpx;
    &__grade {
      display: flex;
      align-items: center;
      font-size: 26rpx;
      color: #939393;
      height: 36rpx;
      margin-bottom: 4rpx;

      .icon {
        width: 16rpx;
        height: 16rpx;
        margin-left: 7rpx;
      }
    }

    &__text {
      font-size: 20rpx;
      color: #939393;
    }
  }

  &-content {
    padding: 18rpx 28rpx 6rpx;
    width: 750rpx;
    height: 240rpx;
    background: linear-gradient(180deg, #ffffff 34%, rgba(255, 255, 255, 0.00));

    &__type {
      margin: 0 0 50rpx;

      .type-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .icon {
          width: 80rpx;
          height: 80rpx;
        }

        .text {
          padding-top: 6rpx;
          font-size: 26rpx;
          color: #333333;
        }
      }
    }

    .list-title {
      position: relative;
      font-weight: 500;
      padding: 0 0 0 20rpx;
      height: 44rpx;
      font-size: 32rpx;
      color: #333333;
      line-height: 44rpx;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 8rpx;
        height: 32rpx;
        border-radius: 4rpx;
        background: #00C196;
      }
    }

    &__list {
      padding: 18rpx 28rpx;
      height: calc(100vh - 324rpx);

      .course-list {
        &__item {
          display: flex;
          align-items: center;
          padding: 20rpx;
          width: 100%;
          height: 216rpx;
          background: #ffffff;
          border-radius: 24rpx;
          margin-bottom: 24rpx;

          .pic {
            width: 288rpx;
            height: 176rpx;
            border-radius: 12.5rpx;
            margin-right: 20rpx;
          }

          .info {
            flex: 1;
          }

          .title {
            font-size: 28rpx;
            font-weight: 500;
            color: #333333;
            margin-bottom: 10rpx;
          }

          .lecturer {
            width: 367rpx;
            font-size: 24rpx;
            color: #333333;
            margin-bottom: 16rpx;
          }

          .desc {
            display: flex;
            align-items: center;
            font-size: 24rpx;
            color: #939393;

            .study {
              margin-left: 27rpx;
            }

            .active {
              color: #00C196;
            }
          }
        }
      }

      .course-empty {
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        &__img {
          width: 384rpx;
          height: 248rpx;
          margin-bottom: 12rpx;
        }

        &__text {
          font-size: 30rpx;
          color: #939393;
          margin-bottom: 15rpx;
        }

        &__btn {
          width: 272rpx;
          height: 73rpx;
          font-size: 34rpx;
          font-weight: 500;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #00C196;
          border-radius: 59rpx;
        }
      }
    }
  }
}
</style>
