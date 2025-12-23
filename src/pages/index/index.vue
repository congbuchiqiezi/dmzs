<template>
  <view />
</template>

<script setup lang="ts">
import { isMiniProgram } from '@/uni_modules/hfs-fe-uni-plugins'

async function getUserInfo() {
  const res = await uni.$http.get('/v2/user-center/user-snapshot')
  uni.setStorageSync('userInfo', res.data)
}

function jumpPage() {
  return uni.reLaunch({ url: '/pages/home/index' })
}

async function authentication() {
  const yjjToken = uni.getStorageSync('yjjToken')
  yjjToken && await getUserInfo()
  jumpPage()
}

onLoad((options: AnyObject | undefined) => {
  if (isMiniProgram() && !options?.token) {
    uni.removeStorageSync('yjjToken')
    uni.removeStorageSync('userInfo')
    uni.removeStorageSync('shieldConfig')
  }
  authentication()
})
</script>
