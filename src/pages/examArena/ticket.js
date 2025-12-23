import { isHFSParent, isHFSStudent } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      options: {},
      ticketsInfo: [],
      config: {},
    }
  },
  computed: {
    isHFSParent() {
      return isHFSParent()
    },
    isHFSStudent() {
      return isHFSStudent()
    },
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    studentInfo() {
      return this.userInfo.linkedStudent
    },
    isMember() {
      return this.userInfo.isMember || false
    },
  },
  async onLoad(options) {
    this.options = options
    const shieldConfig = uni.getStorageSync('shieldConfig') || {}
    const examConfigs = shieldConfig.examConfigs.find(v => +v.examId === +options.examId) || {}
    this.config = Object.assign({}, shieldConfig, examConfigs)
  },
  methods: {
    async getMyTickets() {
      const res = await uni.$http.get('/v2/point-mall/sold-good/myTickets', {}, { custom: { loading: false, error: false } })
      const { tickets = [] } = res.data
      this.ticketsInfo = tickets.find(v => +v.code === +this.virtualGoodCode) || {}
    },
  },
}
