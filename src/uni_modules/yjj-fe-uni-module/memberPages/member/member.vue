<template>
  <view class="member">
    <Coin v-if="options.coin" />
    <template v-else>
      <Interactive ref="interactive" />
      <Vip />
    </template>
  </view>
</template>

<script>
import { onlyShowReportExam } from './util.js'
import Interactive from './components/interactive.vue'
import Vip from './components/vip.vue'
import Coin from './components/coin.vue'

export default {
  components: { Interactive, Vip, Coin },
  data() {
    return {
      options: {},
    }
  },
  computed: {
    prefix() {
      let prefix = '/v1/be-proxy'
      // #ifdef H5
      prefix = feConfig.api.hfs || ''
      // #endif
      return prefix
    },
    examProxy() {
      let prefix = ''
      // #ifdef MP-WEIXIN
      prefix = '/v1/exam-proxy'
      // #endif
      return prefix
    },
  },
  async onLoad(options) {
    const isSingle = await this.checkSingleReport()
    if (isSingle)
      return
    this.options = options
    options.coin && uni.setNavigationBarTitle({ title: '充值学币' })
    !options.coin && this.getPayOrder()
  },
  methods: {
    async checkSingleReport() {
      const { examId, name: examName } = await this.getLastExamList()
      const isSingle = onlyShowReportExam.includes(examId)
      isSingle && uni.redirectTo({ url: `/uni_modules/yjj-fe-uni-module/memberPages/member/singleReport${uni.$u.queryParams({ examId, examName })}` })
      return isSingle
    },
    async getLastExamList() {
      const res = await uni.$http.get(`${this.examProxy}/v4/exam/home-page`)
      const { list = [] } = res.data || {}
      return list[0] || {}
    },
    // 获取待支付订单
    async getPayOrder() {
      try {
        const res = await uni.$http.get(`${this.prefix}/v2/payments/records?good=100`)
        const { id } = (res.data && res.data[0]) || {}
        if (id) {
          return uni.redirectTo({ url: `/uni_modules/yjj-fe-uni-module/memberPages/member/unpaid?id=${id}` })
        }
      }
      // eslint-disable-next-line unused-imports/no-unused-vars
      catch (err) {}
      this.$refs.interactive.init()
    },
  },
}
</script>

<style lang="scss" scoped>
.member {
  min-height: 100vh;
  background: #f6f6f6;
  padding-bottom: 180rpx;
  padding-bottom: calc(env(safe-area-inset-bottom) + 180rpx);
}
</style>
