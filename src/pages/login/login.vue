<template>
  <view class="login">
    <view class="title">
      欢迎登录好分宝
    </view>
    <view v-if="showRole" class="tabs">
      <view v-for="(item, index) in roleList" :key="index" class="tabs-item" :class="{ active: item.type === form.roleType }" @click="form.roleType = item.type">
        {{ item.name }}登录
      </view>
    </view>
    <view class="form">
      <u-form ref="form" :model="form" :rules="rules" error-type="toast">
        <u-form-item prop="loginName" :border-bottom="true" style="position: relative;">
          <u-input v-model="form.loginName" type="number" border="none" clearable disabled-color="#ffffff" placeholder="请输入手机号" placeholder-style="color: #cccccc; font-size: 30rpx;" color="#333333" font-size="30rpx" :custom-style="{ height: '50rpx' }" @focus="showAccountList = false">
            <template v-if="accountList.length" #suffix>
              <u-icon name="arrow-down" color="#e6e6e6" size="40rpx" @click="showAccountList = !showAccountList" />
            </template>
          </u-input>
          <scroll-view v-if="showAccountList" scroll-y="true" class="list">
            <view v-for="(item, index) in accountList" :key="index" class="list-item" @click="selectAccount(item)">
              <view class="list-item__text">
                {{ item.loginName }}
              </view>
              <u-icon name="close" color="#e6e6e6" size="30rpx" @click="removeAccount(item)" />
            </view>
          </scroll-view>
        </u-form-item>
        <u-form-item prop="password" :border-bottom="true">
          <u-input v-model="form.password" :password="password" border="none" clearable disabled-color="#ffffff" placeholder="请输入密码" placeholder-style="color: #cccccc; font-size: 30rpx;" color="#333333" font-size="30rpx" :custom-style="{ height: '50rpx', marginTop: '30rpx' }">
            <template #suffix>
              <u-icon name="eye" color="#e6e6e6" size="50rpx" @click="password = !password" />
            </template>
          </u-input>
        </u-form-item>
      </u-form>
    </view>
    <view class="info">
      <u-checkbox-group v-model="checked">
        <u-checkbox shape="circle" active-color="#00C196" name="login" />
      </u-checkbox-group>
      <view class="desc">
        我已阅读并同意
        <text v-for="(item, index) in agreement" :key="index" class="active" @click="agreementDetail(item.url)">
          <text v-if="item.pre" class="pre">
            {{ item.pre }}
          </text>{{ item.name }}
        </text>
      </view>
    </view>
    <u-button text="立即登录" :custom-style="{ borderRadius: '40rpx', height: '80rpx', color: '#ffffff', fontSize: '30rpx', background: '#00C196' }" :throttle-time="500" @click="handleClick" />
    <view class="role">
      <view class="password" @click="passwordClick">
        忘记密码
      </view>
      <view class="register" @click="registerClick">
        注册新账号
      </view>
    </view>
    <view class="customer-service">
      <u-button text="在线客服" :custom-style="{ border: 'none', height: '80rpx', color: '#00C196', fontSize: '30rpx' }" :throttle-time="500" @click="openCustomerServiceChat" />
    </view>
  </view>
</template>

<script>
import { isMiniProgram } from '@/uni_modules/hfs-fe-uni-plugins'
import { RoleList } from '@/enums'

export default {
  data() {
    return {
      options: {},
      checked: [],
      showRole: false,
      form: {
        loginName: '',
        password: '',
        roleType: 4,
        rememberMe: 1,
      },
      password: true,
      rules: {
        loginName: [
          {
            required: true,
            message: '请输入手机号',
          },
          {
            validator: (rule, value) => {
              return uni.$u.test.mobile(value)
            },
            message: '手机号码不正确',
          },
        ],
        password: [
          {
            required: true,
            message: '请输入密码',
          },
          {
            min: 8,
            message: '密码不能小于8位',
          },
        ],
      },
      agreement: [
        { name: '《好分宝应用使用许可》', url: '/pages/agreement/privacy' },
        { name: '《好分宝隐私政策》', pre: '、', url: '/pages/agreement/permit' },
        { name: '《好分宝儿童隐私政策》', pre: '及', url: '/pages/agreement/childPrivacy' },
      ],
      showAccountList: false,
      accountList: [],
    }
  },
  computed: {
    roleList() {
      return RoleList
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  onLoad(options) {
    this.options = options
    this.accountList = uni.getStorageSync('accountList') || []
    if (this.accountList.length) {
      const { loginName, password } = this.accountList[0]
      this.form = { ...this.form, loginName, password }
    }
  },
  onReady() {
    this.$refs.form.setRules(this.rules)
  },
  methods: {
    selectAccount(item) {
      this.form.loginName = item.loginName
      this.form.password = item.password
      this.showAccountList = false
    },
    removeAccount(item) {
      this.accountList.splice(this.accountList.indexOf(item), 1)
      uni.setStorageSync('accountList', this.accountList)
    },
    saveAccount() {
      const { loginName, password } = this.form || {}
      if (!loginName || !password)
        return
      this.accountList = this.accountList.filter(item => item.loginName !== loginName)
      this.accountList.unshift({ loginName, password })
      uni.setStorageSync('accountList', this.accountList)
    },
    handleClick() {
      if (!this.checked.length) {
        return uni.showToast({
          title: '请先阅读并同意相关协议',
          icon: 'none',
        })
      }
      this.$refs.form.validate().then(async (valid) => {
        if (!valid)
          return
        try {
          const res = await uni.$http.post('/v2/users/sessions', this.form)
          const { token = '' } = res.data
          uni.setStorageSync('yjjToken', token)
          this.saveAccount()
          // #ifdef H5
          if (this.isMiniProgram) {
            return jWeixin.miniProgram.reLaunch({ url: `/pages/index/index?type=login&phone=${this.form.loginName}` })
          }
          // #endif
          return uni.reLaunch({ url: '/pages/index/index' })
        }
        catch (err) {
          return uni.$u.toast(err.msg || '登录失败')
        }
      })
    },
    agreementDetail(url) {
      return uni.navigateTo({
        url,
      })
    },
    registerClick() {
      return uni.navigateTo({
        url: `/pages/login/password${uni.$u.queryParams({ ...this.options, roleType: this.form.roleType })}`,
      })
    },
    passwordClick() {
      return uni.navigateTo({
        url: `/pages/login/forgetPassword?roleType=${this.form.roleType}`,
      })
    },
    openCustomerServiceChat() {
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/pages/wechat/wechatService' })
      }
      // #endif
      window.open(feConfig.customerServiceLink)
    },
  },
}
</script>

<style lang="scss" scoped>
.login {
  position: relative;
  height: 100vh;
  padding: 60rpx 58rpx 0;
  background: #ffffff;
  .title {
    font-size: 55rpx;
    font-weight: 500;
    color: #333333;
    margin-bottom: 90rpx;
  }
  .tabs {
    display: flex;
    align-items: center;
    margin-bottom: 80rpx;
    .tabs-item {
      position: relative;
      font-size: 34rpx;
      color: #666666;
      margin-right: 66rpx;
      &.active {
        font-weight: 500;
        color: #333333;
        &::after {
          content: '';
          position: absolute;
          left: 50%;
          bottom: -18rpx;
          transform: translateX(-50%);
          width: 87rpx;
          height: 8rpx;
          background: #00C196;
          border-radius: 40rpx;
        }
      }
      &:last-child {
        &::before {
          content: '';
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          left: -33rpx;
          width: 1rpx;
          height: 26rpx;
          background: #e6e6e6;
          border-radius: 1rpx;
        }
      }
    }
  }
  .form {
    width: 100%;
    margin-bottom: 32rpx;
    .list {
      width: 100%;
      position: absolute;
      top: calc(100% - 2rpx);
      left: 0;
      background-color: #ffffff;
      z-index: 9999;
      max-height: 40vh;
      animation: show 0.1s ease-in-out;
      box-shadow: 0rpx 0rpx 16rpx 0rpx rgba(0,0,0,0.06);
      &-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20rpx;
        height: 80rpx;
        border-bottom: 1rpx solid #e6e6e6;
      }
    }
  }
  .role {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20rpx;
    .password {
      font-size: 26rpx;
      color: #999999;
    }
    .register {
      font-size: 26rpx;
      color: #00C196;
    }
  }
  .info {
    display: flex;
    align-items: center;
    margin-bottom: 40rpx;
  }
  .desc {
    font-size: 24rpx;
    color: #999999;
  }
  .active {
    color: #00C196;
    .pre {
      color: #999999;
    }
  }
  .customer-service {
    position: absolute;
    bottom: 40rpx;
    left: 50%;
    transform: translateX(-50%);
  }
}

@keyframes show {
  0% {
    max-height: 0;
  }
  100% {
    max-height: 40vh;
  }
}
</style>
