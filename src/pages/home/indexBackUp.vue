<template>
  <view class="home">
    <view class="home-content">
      <u-navbar placeholder>
        <template #left>
          <view class="info" @click="gradeClick">
            <image class="info-avatar" src="../../static/home/mine_img_avatar_default.png" />
            <template v-if="isLogin">
              <view v-if="version" class="info-area">
                {{ version }}<u-icon name="arrow-down-fill" color="#333333" size="18rpx" :custom-style="{ marginLeft: '10rpx' }" />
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
        <view v-for="item in typeList" :key="item.title" class="type-item" :style="{ background: item.style.background }" @click="jumpWebView(item.type)">
          <view class="type-item__content">
            <view class="title">
              {{ item.title }}
            </view>
            <view class="subtitle">
              {{ item.subtitle }}
            </view>
            <image class="icon" :src="resourceUrl + item.icon" />
          </view>
        </view>
      </view>
      <view class="tools tools-study">
        <view class="tools-title">
          <view class="line" />学习
        </view>
        <view class="tools-list">
          <template v-for="item in studyList">
            <view v-if="item.show" :key="item.title" class="tools-list-item" @click="jumpWebView(item.type)">
              <image v-if="item.topIcon" class="hot" :src="resourceUrl + item.topIcon" />
              <image class="icon" :src="resourceUrl + item.icon" />
              <view class="title">
                {{ item.title }}
              </view>
            </view>
          </template>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { BrowserType } from '@/enums'
import { isMiniProgram } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      resourceUrl: 'https://fe-resource.haofenshu.com/hfs-fe-portal-miniprogram/images/',
      options: {},
      userInfo: {}, // 用户信息
      typeList: [
        {
          icon: 'home-exam-icon.png',
          title: '考试',
          subtitle: '看成绩｜纠错题',
          type: 'exam',
          style: { background: 'linear-gradient(180deg,#ffaa2b 0%, #ffc570)' },
        },
        {
          icon: 'home-record-icon.png',
          title: '考试档案',
          subtitle: '知进退｜找突破',
          type: 'record',
          style: { background: 'linear-gradient(180deg,#4ca0ff, #81bcff)' },
        },
        {
          icon: 'home-book-icon.png',
          title: 'AI错题本',
          subtitle: '录错题｜做复习',
          type: 'wrongBook',
          style: { background: 'linear-gradient(180deg,#3dd987 1%, #4ded99 100%)' },
        },
      ],
      studyList: [
        { title: '课程', type: 'course', icon: 'tools-course.png', show: true },
        { title: '练习', type: 'practice', icon: 'tools-practice.png', show: true },
        { title: '试卷下载', type: 'paperDownload', icon: 'tools-paper.png', show: true },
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
  padding: 30rpx 30rpx 60rpx 30rpx;
  background: #f6f6f6;
  .info {
    display: flex;
    align-items: center;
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
  }
  .type {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 23rpx;
    &-item {
      position: relative;
      width: 222rpx;
      height: 250rpx;
      border-radius: 36rpx;
      padding: 28rpx 16rpx 18rpx 24rpx;
      &__content {
        position: absolute;
        top: 24rpx;
        left: 26rpx;
        .title {
          font-size: 36rpx;
          font-weight: bold;
          color: #ffffff;
        }
        .subtitle {
          font-size: 26rpx;
          color: #ffffff;
          margin-bottom: 16rpx;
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
    width: 100%;
    padding-top: 14rpx;
    background-color: #ffffff;
    border-radius: 20rpx;
    box-shadow: 0 0 18rpx 0 rgba(240,241,244,0.50), 0 2rpx 18rpx 2rpx rgba(240,241,244,0.50);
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
        width: 25%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        margin-bottom: 14rpx;
        position: relative;
        .icon {
          width: 60rpx;
          height: 60rpx;
          margin-bottom: 10rpx;
        }
        .hot {
          width: 34rpx;
          height: 22rpx;
          position: absolute;
          right: 34rpx;
          top: -8rpx;
        }
        .title {
          font-size: 25rpx;
          color: #282423;
        }
        &:last-child {
          margin-right: auto;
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
}
</style>
