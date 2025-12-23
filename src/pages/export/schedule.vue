<template>
  <view />
</template>

<script>
import { isMiniProgram } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      options: {},
      url: '',
    }
  },
  computed: {
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  onLoad(options) {
    this.options = options
    this.isMiniProgram && this.init()
  },
  methods: {
    init() {
      this.url = decodeURIComponent(this.options.url || '')
      if (!this.url)
        return uni.$u.toast('参数错误')
      uni.showLoading({ title: '导出中', mask: true })
      window.updateProgress = this.updateProgress
      window.exportIframe = this.createIframe(this.url, { width: '0', height: '0', borderWidth: '0' })
    },
    createIframe(src, style = {}) {
      const iframe = document.createElement('iframe')
      Object.assign(iframe.style, style)
      iframe.src = src
      window.document.body.appendChild(iframe)
      return iframe
    },
    updateProgress(e) {
      const { data, index, total, err, loading } = e
      if (err) {
        uni.hideLoading()
        return uni.$u.toast('导出失败')
      }
      if (data) {
        const { linkedStudent = {} } = uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
        const { studentName = '' } = linkedStudent
        const { params = {} } = this.urlParser(this.url)
        const { examName = '', subject = '', typeName = '' } = params
        jWeixin.miniProgram.postMessage({ data: { global: 'document', data } })
        return jWeixin.miniProgram.redirectTo({ url: `/tabPages/document/open${uni.$u.queryParams({ name: `${studentName}的${subject}${examName}(${typeName})_${new Date().getTime()}`, suffix: 'pdf' })}` })
      }
      if (loading) {
        return uni.showLoading({ title: '正在打开文件...', mask: true })
      }
      return uni.showLoading({ title: `导出中(${((index + 1) / total * 100).toFixed(0)}%)`, mask: true })
    },
    urlParser(url) {
      const obj = {}
      const res = url.split('?')
      res[1] && res[1].split('&').forEach((v) => {
        const [key, value] = v.split('=')
        obj[key] = value
      })
      return {
        domain: res[0],
        query: res[1],
        params: obj,
      }
    },
  },
}
</script>
