<template>
  <view class="edit-area">
    <SelectArea ref="selectArea" :area-info="areaInfo" @change="savePersonalSetting" />
  </view>
</template>

<script>
import selectArea from '../../components/selectArea.vue'
import { isHFSApp, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { SelectArea: selectArea },
  data() {
    return {
      options: {},
      areaInfo: [],
    }
  },
  async onLoad(options) {
    this.options = options
    await this.getAreaInfo()
    this.getPersonalSetting()
  },
  methods: {
    personalSetting(profile) {
      this.$refs.selectArea.personalSetting(profile)
    },
    // 获取个人设置（区域年级教材）
    async getPersonalSetting() {
      try {
        const res = await uni.$http.get('/tiku_api_proxy/v1/books/profile', { custom: { error: false } })
        this.personalSetting(res.data)
      }
      catch (err) {
        if (err.code === 4122) {
          return this.personalSetting({})
        }
        return uni.$u.toast(err.msg || '获取个人设置失败')
      }
    },
    // 获取省市信息
    async getAreaInfo() {
      const res = await uni.$http.get('/kb_api/v2/regions/simple')
      const { region = {} } = res.data
      this.areaInfo = region.children || []
    },
    // 保存个人设置
    async savePersonalSetting(region) {
      await uni.$http.post('/tiku_api_proxy/v1/books/profile', { region })
      const regionStr = `${region.province || ''}${region.city || ''}`
      const eventChannel = this.getOpenerEventChannel()
      eventChannel.emit('regionChange', { regionStr })
      if (isMiniProgram()) {
        jWeixin.miniProgram.postMessage({ data: { action: 'regionChange', data: { regionStr } } })
        return this.options.back ? uni.navigateBack() : jWeixin.miniProgram.navigateBack()
      }
      if (isHFSApp() && !this.options.back) {
        return nativeBridge.callHandler('goBack', 'goBack')
      }
      return uni.navigateBack()
    },
  },
}
</script>

<style lang="scss" scoped>
.edit-area {
  height: 100vh;
  background: #fff;
}
</style>
