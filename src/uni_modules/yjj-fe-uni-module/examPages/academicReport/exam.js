import { isHFSApp, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/exam/images/academicReport/`,
      options: {},
      userInfo: {},
      config: {},
      examDetail: {},
      scrollTop: 0,
      currentScrollTop: 0,
      tabsStyle: {
        lineColor: 'transparent',
        inactiveStyle: {
          color: '#939393',
          fontSize: '28rpx',
          padding: '4rpx 30rpx',
          textAlign: 'center',
        },
        activeStyle: {
          color: '#00C196',
          fontWeight: '500',
          fontSize: '28rpx',
          backgroundColor: 'rgba(0, 193, 150, 0.20)',
          padding: '4rpx 30rpx',
          textAlign: 'center',
          borderRadius: '28rpx',
        },
        itemStyle: {
          height: '80rpx',
          padding: 0,
        },
      },
    }
  },
  computed: {
    prefix() {
      let prefix = ''
      // #ifdef MP-WEIXIN
      prefix = '/v1/exam-proxy'
      // #endif
      return prefix
    },
    isMember() {
      return this.userInfo.isMember || false
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    visible() {
      return this.examDetail && this.examDetail.visible === 1
    },
  },
  async onLoad(options) {
    this.options = options
    this.userInfo = uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    const shieldConfig = uni.getStorageSync('shieldConfig')
    const examConfigs = shieldConfig.examConfigs.find(v => +v.examId === +options.examId) || {}
    this.config = Object.assign({}, shieldConfig, examConfigs)
    this.getExamOverview()
  },
  onPageScroll(e) {
    uni.$u.debounce(() => { this.scrollTop = e.scrollTop }, 200)
    this.currentScrollTop = e.scrollTop
  },
  methods: {
    // 获取学情报告
    async getExamOverview() {
      const res = await uni.$http.get(`${this.prefix}/v4/exam/overview?examId=${this.options.examId}`)
      this.examDetail = res.data || {}
      this.examDetail.difficulty = Number.parseFloat(this.examDetail.difficulty).toFixed(2)
      this.examDetail.scoreRate = (this.examDetail.scoreRate * 100).toFixed(0)
      this.initPage()
      // #ifdef H5
      isHFSApp() && nativeBridge.callHandler('commitPointsTask', JSON.stringify({ taskId: 33 }))
      // #endif
    },
    jumpExamRecord(event) {
      this.reportEventParams(event)
      uni.redirectTo({ url: '/uni_modules/yjj-fe-uni-module/examPages/examRecord/index' })
    },
    reportEventParams(event) {
      // #ifdef H5
      if (!event || typeof event !== 'string')
        return
      nativeBridge.callHandler('UmengEventParams', event)
      // #endif
    },
  },
}
