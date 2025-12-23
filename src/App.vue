<script setup lang="ts">
import { checkUpdate } from './utils'
import { isHFSApp, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

onLaunch((options?: App.LaunchShowOption) => {
  // #ifndef H5
  checkUpdate() // 小程序检测版本升级
  // #endif
  getUserInfo(options)
})

onShow(() => {})

onHide(() => {})

function getUserInfo(options?: App.LaunchShowOption) {
  isMiniProgram() && (getApp().globalData!.userInfo = JSON.parse(decodeURIComponent(options?.query.userInfo || '{}'))) && setStorage()
  isHFSApp() && nativeBridge.callHandler('getUserInfo', 'getUserInfo', (res: string) => {
    getApp().globalData!.userInfo = JSON.parse(res || '{}')
    setStorage()
  });
  (window as any).userInfo && (getApp().globalData!.userInfo = JSON.parse((window as any).userInfo)) && setStorage()
}

function setStorage() {
  const { hfsToken: yjjToken } = getApp().globalData!.userInfo
  yjjToken && uni.setStorageSync('yjjToken', yjjToken)
}
</script>

<script lang="ts">
export default {
  globalData: {
    userInfo: {}, // 用户信息
  },
}
</script>

<style lang="scss">
@import './assets/styles/reset.scss';
@import 'uview-plus/index.scss';
</style>
