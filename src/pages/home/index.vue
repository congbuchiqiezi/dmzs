<template>
  <view class="home">
    <view class="home-content">
      <u-navbar :height="57" placeholder>
        <template #left>
          <view class="info" @click="gradeClick">
            <image class="info-avatar" src="../../static/home/mine_img_avatar_default.png" />
            <template v-if="isLogin">
              <view v-if="version" class="info-area">
                {{ version }}
                <image class="info-arrow" src="../../static/home/avater_arrow.png" />
              </view>
              <view v-else class="info-area">
                设置教材版本
              </view>
            </template>
            <template v-else>
              <view class="info-area">
                登录
              </view>
            </template>
          </view>
        </template>
      </u-navbar>
      <view class="type">
        <view
          v-for="item in typeList" :key="item.title" class="type-item" :style="{
            background: item.style.background,
            backgroundSize: '100% 100%',
          }" @click="jumpWebView(item.type)"
        >
          <view class="type-item__content">
            <view class="title">
              {{ item.title }}
            </view>
            <view class="subtitle">
              {{ item.subtitle }}
            </view>
          </view>
        </view>
      </view>
      <view class="tools tools-study">
        <view class="tools-list">
          <template v-for="item in studyList">
            <view v-if="item.show" :key="item.title" class="tools-list-item" @click="jumpWebView(item.type)">
              <image v-if="item.topIcon" class="hot" :src="resourceUrl + item.topIcon" />
              <image class="icon" :src="resourceUrl + item.icon" />
              <view class="right">
                <view class="title">
                  {{ item.title }}
                </view>
                <view class="subtitle">
                  点击进入
                  <u-icon class="subtitle-icon" name="arrow-right" color="#939393" size="12" />
                </view>
              </view>
            </view>
          </template>
        </view>
      </view>
      <view class="bg" />
    </view>
  </view>
</template>

<script>
import { BrowserType } from '@/enums'
import { isMiniProgram } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/home/images/`,
      options: {},
      userInfo: {}, // 用户信息
      typeList: [
        {
          icon: 'home-exam-icon.png',
          title: '考试',
          subtitle: '看成绩｜纠错题',
          type: 'exam',
          style: { background: 'url(../../static/home/exam.png)' },
        },
        {
          icon: 'home-record-icon.png',
          title: '考试档案',
          subtitle: '知进退｜找突破',
          type: 'record',
          style: { background: 'url(../../static/home/files.png)' },
        },
      ],
      studyList: [
        { title: 'AI错题本', type: 'wrongBook', icon: 'home_icon_ctb.png', show: true },
        { title: '课程', type: 'course', icon: 'home_icon_kc.png', show: true },
        { title: '练习', type: 'practice', icon: 'home_icon_lx.png', show: true },
        { title: '试卷下载', type: 'paperDownload', icon: 'home_icon_sjxz.png', show: true },
        // { title: '作业', type: 'assignment', icon: 'home_icon_khzy.png', show: true },
      ],
      profile: {
        grade: '',
      },
      regionStr: '',
    }
  },
  computed: {
    isMiniProgram() {
      return isMiniProgram()
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    hasStudent() {
      return this.userInfo.linkedStudent && (this.userInfo.linkedStudent.isVirtual === 2)
    },
    isLogin() {
      return !!this.userInfo.userId
    },
    version() {
      const { grade } = this.profile || {}
      const { regionStr } = this
      const arr = [grade, regionStr].filter(Boolean)
      return arr.join('/')
    },
  },
  async onLoad(options) {
    this.options = options
    this.userInfo = uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    if (this.isLogin) {
      this.getPersonalSetting()
      this.getShieldConfig()
    }
  },
  methods: {
    // 获取屏蔽配置
    async getShieldConfig() {
      const res = await uni.$http.get('/v2/config/school/hidden-config')
      this.config = res.data
      uni.setStorageSync('shieldConfig', res.data)
    },
    // 跳转webview
    jumpWebView(typeParams) {
      const { url, platform, login, bindStudent, setVersion } = BrowserType[typeParams]
      if (login && !this.isLogin) {
        return this.navigateTo({ url: feConfig.login })
      }
      if (bindStudent && !this.hasStudent) {
        return this.navigateTo({ url: '/pages/me/bindStudent' })
      }
      if (setVersion && !this.version) {
        return this.navigateTo({
          url: '/pages/edit/editInfo',
          events: {
            profileChange: this.profileChange,
          },
        })
      }
      url && this.navigateTo({
        url,
        events: {
          profileChange: this.profileChange,
          regionChange: this.regionChange,
        },
      }, platform)
    },
    navigateTo(params, platform) {
      if (this.isMiniProgram) {
        const path = encodeURIComponent(`${window.location.origin}${params.url}`)
        const url = platform ? params.url : `/pages/browser/browser?url=${path}`
        return jWeixin.miniProgram.navigateTo({ url })
      }
      return uni.navigateTo(params)
    },
    profileChange(data) {
      this.profile = data.profile
    },
    regionChange(data) {
      this.regionStr = data.regionStr
    },
    gradeClick() {
      this.jumpWebView('version')
    },
    // 获取个人设置（区域年级教材）
    async getPersonalSetting() {
      const res = await uni.$http.get('/tiku_api_proxy/v1/books/profile', {}, { custom: { error: false } })
      const { book_profile: profile = {}, region = {} } = res.data
      const { province = '', city = '' } = region
      this.profile = profile
      this.regionStr = `${province}${city}`
    },
  },
}
</script>

<style lang="scss" scoped>
.home {
  min-height: 100vh;
  background: #f6f6f6;

  &-content {
    position: relative;
    padding: 0 28rpx;
    padding-bottom: 100rpx;
  }

  .bg {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    width: 100%;
    height: 368rpx;
    background: linear-gradient(180deg, #c4f5eb, #f6f6f6);
  }

  .info {
    display: flex;
    background: transparent;
    align-items: center;
    z-index: 10;
    padding: 10rpx 0;
    position: relative;

    &-avatar {
      width: 62rpx;
      height: 62rpx;
    }

    &-area {
      display: flex;
      align-items: center;
      margin-left: 12rpx;
      font-size: 24rpx;
      color: #333333;
    }

    &-arrow {
      padding-left: 6rpx;
      padding-top: 6rpx;
      width: 16rpx;
      height: 16rpx;
    }
  }

  .type {
    z-index: 10;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    &-item {
      position: relative;
      width: 100%;
      height: 220rpx;
      margin-bottom: 24rpx;
      display: flex;
      flex-direction: column;
      justify-content: center;

      &__content {
        margin-left: 40rpx;

        .title {
          font-size: 44rpx;
          font-weight: bold;
          color: #ffffff;
        }

        .subtitle {
          font-size: 32rpx;
          color: #ffffff;
          margin-top: 6rpx;
        }

        .icon {
          width: 104rpx;
          height: 106rpx;
          margin-left: auto;
        }
      }
    }
  }

  .tools {
    z-index: 10;
    position: relative;
    width: 100%;

    &-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333333;
      margin-bottom: 25rpx;
      display: flex;
      align-items: center;

      .line {
        width: 8rpx;
        height: 26rpx;
        background: #ffba1d;
        margin-right: 14rpx;
      }
    }

    &-list {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;

      &-item {
        width: calc((100% - 26rpx) /2);
        height: 164rpx;
        display: flex;
        align-items: center;
        margin-bottom: 24rpx;
        position: relative;
        background: #ffffff;
        border-radius: 24rpx;

        .icon {
          width: 96rpx;
          height: 96rpx;
          margin-left: 24rpx;
          margin-right: 36rpx;
        }

        .right {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;

          .title {
            font-size: 36rpx;
            font-weight: 500;
            color: #333333;
            padding-bottom: 6rpx;
          }

          .subtitle {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 26rpx;
            line-height: 36rpx;
            color: #939393;
          }

        }

        .hot {
          width: 34rpx;
          height: 22rpx;
          position: absolute;
          right: 34rpx;
          top: -8rpx;
        }

      }
    }

    &-study {
      margin-bottom: 20rpx;
    }
  }

  &-btn {
    position: fixed;
    bottom: 100rpx;
    right: 0;
    width: 150rpx;
  }
  ::v-deep .u-navbar__content {
    background-color: transparent !important;
  }
}
</style>
