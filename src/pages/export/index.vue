<template>
  <view class="task" :class="{ hidden: $refs.dropdown && $refs.dropdown.opened }">
    <view class="task-content">
      <view class="task-content__name">
        <image class="edit" src="../../static/export/edit.png" />
        <zb-dropdown-menu ref="dropdown" @toggle-item="dropdownClick">
          <zb-dropdown-item v-model="options.examId" name="exam" :options="examOptions" @change="changeDropdown" />
        </zb-dropdown-menu>
        <image class="select" src="../../static/export/select.png" @click.stop="openDropdown" />
        <view v-if="typeMap.practice" class="btn" @click="toPractice">
          在线练习
        </view>
      </view>
      <view class="task-content__subject">
        <view class="task-title">
          选择学科
        </view>
        <view class="list">
          <view v-for="(item, index) in wrongList" :key="index" class="list-item" :class="{ active: paperIds.includes(item.id) }" @click="changeSubject(item)">
            <text>{{ item.subject.slice(0, 2) }}({{ item[mode ? 'recommend' : 'wrongNum'] }})</text>
            <image v-if="paperIds.includes(item.id)" class="list-item__icon" src="../../static/export/selected_active.png" />
          </view>
        </view>
      </view>
      <view class="task-content__mode">
        <view class="task-title">
          选择范围
        </view>
        <view class="list">
          <view v-for="(item, index) in typeMap.modeList" :key="index" class="list-item" :class="{ active: mode === item.value }" :style="typeMap.style" @click="changeMode(item)">
            <view class="list-item__name">
              {{ item.name }}
            </view>
            <text class="list-item__tips">
              {{ item.tips }}
            </text>
            <view v-if="item.value === 1" class="list-item__right">
              推荐
            </view>
            <image v-if="mode === item.value" class="list-item__icon" src="../../static/export/selected_active.png" />
          </view>
        </view>
      </view>
      <view class="task-content__tips">
        <image class="pic" :src="typeMap.tips" mode="widthFix" />
      </view>
    </view>
    <view class="task-button">
      <image class="task-button__sample" src="../../static/export/sample.png" mode="widthFix" @click="clickExample" />
      <view class="task-button__btn" @click="exportClick">
        立即导出
      </view>
    </view>
    <!-- <view v-if="!isMember && showTicketPopTag" class="task-ticket">
      <TicketPop v-if="!isMiniProgram || ticketInfo.count > 0" name="错题导出券" unit="科" :count="ticketInfo.count" @go-to-growth="goToGrowth" />
      <image v-if="receiveSuccess" class="task-ticket__gif" :src="`${resourceUrl}gif_dz.gif`" />
    </view> -->
    <u-popup :show="popup.show" :mode="popup.mode" :overlay="popup.overlay" :safe-area-inset-bottom="false" bg-color="transparent" @touchmove.stop.prevent>
      <view v-if="popup.type === 'export'" class="task-popup">
        <view class="task-popup__title">
          导出提示
        </view>
        <view class="task-popup__container">
          <view class="desc">
            <view class="desc-title">
              学科：
            </view>
            <view class="desc-name">
              {{ popup.params.papers.map(v => v.subject).join('、') }}
            </view>
          </view>
          <view class="desc">
            <view class="desc-title">
              题数：
            </view>
            <view class="desc-name">
              {{ popup.params.questionNum }}题
            </view>
          </view>
          <view class="desc">
            <view class="desc-title">
              时间：
            </view>
            <view class="desc-name">
              {{ durationFormat(popup.params.duration) }}
            </view>
          </view>
        </view>
        <view v-if="popup.params.showTicket" class="task-popup__check">
          <image class="icon" :src="ticketIsCheckTag ? require('../../static/export/checked.png') : require('../../static/export/uncheck.png')" @click="checkTicket" />
          <view class="count">
            使用{{ needTicketPaper.length }}张单科错题导出券，<text class="active">
              当前{{ ticketInfo.count }}张。
            </text>
          </view>
        </view>
        <view class="task-popup__tips">
          为保证导出成功，中途请勿关闭或退出{{ isMiniProgram ? '小程序' : 'APP' }}
        </view>
        <view class="task-popup__btn" @click="createTask">
          确定导出
        </view>
        <view class="task-popup__close" @click="closePopup">
          <u-icon name="close" color="#333333" bold size="32rpx" />
        </view>
      </view>
      <view v-if="popup.type === 'vip'" class="task-popup vip">
        <view class="task-popup__title">
          温馨提示
        </view>
        <view class="task-popup__content">
          <view class="desc">
            {{ typeMap.desc }}
          </view>
          <image class="pic" :src="typeMap.vip" mode="widthFix" />
        </view>
        <view class="task-popup__btn" @click="jumpVip">
          立即开通
        </view>
        <view class="task-popup__close" @click="closePopup">
          <u-icon name="close" color="#333333" bold size="32rpx" />
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
// import ticketPop from '../../components/ticketPop.vue'
import { isHFSApp, isHFSStudent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  // components: { TicketPop: ticketPop },
  data() {
    return {
      resourceUrl: `${feConfig.resourceUrl}/images/`,
      ticketData: {
        code: 2023,
        name: '错题导出券',
      },
      ticketInfo: {},
      options: {},
      isMember: false, // 接口返回的是否能导的标记
      examList: [],
      wrongList: [],
      tagMap: {
        1: '期中',
        2: '期末',
        3: '月考',
        4: '竞赛',
        5: '普通',
      },
      paperIds: [],
      mode: 1,
      popup: {
        show: false,
        mode: 'center',
        overlay: true,
        type: '',
        params: {},
      },
      showTicketPopTag: false,
      ticketIsCheckTag: true, // 是否勾选错题导出券标记
      receiveSuccess: false,
      selectPapers: [], // 选择之后的试卷数据，主要为了取出所有id并过滤已兑换的paperId，计算还需要多少券
      typeList: [
        {
          name: '错题订正',
          type: 1,
          modeList: [
            {
              name: '智选错题',
              value: 1,
              tips: '优先订正与能力匹配的错题',
            },
            {
              name: '全选错题',
              value: 0,
            },
          ],
          improve: 0,
          event: 'ks_ctdz_dcdz_Bljdc',
          vipEvent: 'ks_ctdz_viptc_ljkt_pay',
          tips: require('../../static/export/correct.png'),
          vip: require('../../static/export/export_correct.png'),
          desc: '“错题订正”贴合学生能力水平筛选错题，是好分宝VIP会员特色权益之一。',
          pdf: 'https://fe-resource.yuejuanjia.com/exam/pdf/cuotidingzheng.pdf',
        },
        {
          name: '举一反三练',
          type: 2,
          modeList: [
            {
              name: '智选',
              value: 1,
              tips: '只对难度适合自己的错题\n推荐举一反三题',
            },
            {
              name: '全选',
              value: 0,
              tips: '对所有错题\n推荐举一反三题',
            },
          ],
          style: {
            height: '126rpx',
          },
          practice: true,
          improve: 1,
          event: 'ks_jyfsl_Bljdc',
          vipEvent: 'ks_jyfsl_viptc_ljkt_pay',
          tips: require('../../static/export/practice.png'),
          vip: require('../../static/export/export_practice.png'),
          desc: '“举一反三练”通过大数据智能算法，为您推荐好题，是好分宝VIP会员特色权益之一。',
          pdf: 'https://fe-resource.yuejuanjia.com/exam/pdf/juyifansan.pdf',
        },
        {
          name: '错题间隔练',
          type: 3,
          modeList: [
            {
              name: '智选错题',
              value: 1,
              tips: '重练与能力匹配的错题',
            },
            {
              name: '全选错题',
              value: 0,
            },
          ],
          improve: 0,
          event: 'ks_ctjgl_Bljdc',
          vipEvent: 'ks_ctjgl_viptc_ljkt_pay',
          tips: require('../../static/export/interval.png'),
          vip: require('../../static/export/export_interval.png'),
          desc: '“错题间隔练”利用艾宾浩斯遗忘曲线，科学重练，对抗遗忘，是好分宝VIP会员特色权益之一。',
          pdf: 'https://fe-resource.yuejuanjia.com/exam/pdf/cuotijiangelian.pdf',
        },
      ],
    }
  },
  computed: {
    examId() {
      return this.options.examId || ''
    },
    examOptions() {
      return this.examList.map(v => ({ text: `${uni.$u.timeFormat(v.eventTime, 'yyyymmdd')}${v.grade}${this.tagMap[v.type]}考试`, value: `${v.id}` }))
    },
    examItem() {
      return this.examList.find(item => item.id === +this.examId) || {}
    },
    showVip() {
      if (isHFSStudent()) {
        return false
      }
      return true
    },
    typeMap() {
      const { type = 1 } = this.options
      return this.typeList.find(v => v.type === +type) || {}
    },
    improve() {
      return this.typeMap.improve
    },
    // 需要用券导出的试卷 = 已选试卷 - 已用券兑换过的试卷
    needTicketPaper() {
      const { exchanged = [] } = this.ticketInfo || {}
      const filteredList = this.selectPapers.filter(paper => !exchanged.some(exchangeds => exchangeds.targetId === paper.paperId))
      return filteredList
    },
    isHFSApp() {
      return isHFSApp()
    },
    isMiniProgram() {
      return isMiniProgram()
    },
  },
  async onLoad(options) {
    this.options = options
    const exportMode = uni.getStorageSync('export_mode')
    this.mode = exportMode === '' ? 1 : exportMode
    uni.setNavigationBarTitle({ title: this.typeMap.name })
    this.receiveTicket()
    await this.getExamList()
    this.getWrongList()
  },
  onShow() {
    this.getTicketRight()
  },
  methods: {
    async receiveTicket() {
      if (!this.options.received)
        return
      const params = { code: '2023', func: this.options.received }
      await uni.$http.post('/v3/grow/receive/func-ticket', params, { custom: { loading: false, error: false } })
      this.getTicketRight()
      this.receiveSuccess = true
      await uni.$u.sleep(3000)
      this.receiveSuccess = false
    },
    // 获取指定功能券权益
    async getTicketRight() {
      const res = await uni.$http.get(`/v3/grow/ticket/right?code=${this.ticketData.code}`)
      this.ticketInfo = res.data || {}
      this.showTicketPopTag = true
    },
    // 获取考试列表
    async getExamList() {
      const res = await uni.$http.get(`/v4/exam/grade?examId=${this.examId}`)
      this.examList = (res.data || []).reverse()
    },
    // 按考试查错题
    async getWrongList() {
      const res = await uni.$http.get(`/v4/exam/cuoti-overview?examId=${this.examId}`)
      const { papers = [], isMember = false } = res.data || {}
      this.wrongList = papers
      this.isMember = isMember
      this.paperIds = papers.filter(v => v.originStatus).map(v => v.id).filter((_, i) => !this.isMiniProgram || i === 0)
    },
    // 券兑换
    async exportCoupon() {
      const ids = this.needTicketPaper.map(v => v.paperId)
      await uni.$http.post('/v3/grow/ticket-service', { code: this.ticketData.code, targetIds: ids })
      uni.$u.toast('兑换成功')
      this.getTicketRight()
    },
    openDropdown() {
      this.$refs.dropdown.toggleItem(0)
    },
    dropdownClick() {
      this.$refs.dropdown.style.top = '120rpx'
    },
    changeDropdown() {
      this.paperIds = []
      this.wrongList = []
      this.getWrongList()
    },
    changeSubject({ id, originStatus }) {
      if (!originStatus)
        return uni.$u.toast('学校未上传原卷无法导出')
      if (this.paperIds.includes(id)) {
        this.paperIds = this.paperIds.filter(item => item !== id)
        return
      }
      if (this.isMiniProgram) {
        this.paperIds = [id]
        return
      }
      this.paperIds.push(id)
    },
    changeMode({ value }) {
      this.mode = value
    },
    exportClick() {
      if (!this.paperIds.length)
        return uni.$u.toast('请选择导出学科')
      const { eventTime, type: examType, grade } = this.examItem
      const { name: typeName, type, event } = this.typeMap
      const examName = `${uni.$u.timeFormat(eventTime, 'yyyymmdd')}${grade}${this.tagMap[examType]}考试`
      const papers = this.wrongList.filter(v => this.paperIds.includes(v.id)).map((v) => {
        const { id: paperId, subject, recommend = 0, wrongNum = 0 } = v
        const questionNum = this.mode ? recommend : wrongNum
        return {
          paperId,
          subject,
          url: `${window.location.origin}/pages/export/pdf${uni.$u.queryParams({ examId: this.examId, paperId, subject, mode: this.mode, improve: this.improve, type, typeName, examName })}`,
          questionNum,
          duration: this.durationModal(questionNum),
        }
      }).filter(v => v.questionNum > 0)
      if (!papers.length)
        return uni.$u.toast('无推荐复习错题，建议重新选择')
      const count = Math.min(papers.length, 2)
      const duration = Math.max(Math.ceil(papers.reduce((a, b) => a + b.duration, 0) / count), ...papers.map(v => v.duration), 20)
      const params = {
        count,
        duration,
        examName,
        examId: this.examId,
        questionNum: papers.reduce((a, b) => a + b.questionNum, 0),
        time: new Date().getTime(),
        filePath: '',
        status: 0,
        readStatus: 0,
        type,
        typeName,
        papers,
      }
      this.selectPapers = papers
      setTimeout(() => { this.reportEvent(event) }, 3000)
      if (!this.isMember && this.needTicketPaper.length) {
        const { count = 0 } = this.ticketInfo || {}
        if (count < 1)
          return this.showVip ? this.showPopup('vip', { mode: 'bottom' }) : uni.$u.toast('请到家长端导出')
        if (count < this.needTicketPaper.length)
          return uni.$u.toast('错题导出券不足请重新选择学科')
        return this.showPopup('export', { params: { ...params, showTicket: true }, mode: 'center' })
      };
      return this.showPopup('export', { params: { ...params, showTicket: false }, mode: 'center' })
    },
    async createTask() {
      if (!this.isMember) {
        if (!this.ticketIsCheckTag) {
          return uni.$u.toast('请选中错题导出券')
        }
        if (this.needTicketPaper.length && this.needTicketPaper.length <= this.ticketInfo.count) {
          await this.exportCoupon()
        }
      }
      this.closePopup()
      uni.setStorageSync('export_mode', this.mode)
      const { params } = this.popup
      if (this.isHFSApp) {
        nativeBridge.callHandler('commitPointsTask', JSON.stringify({ taskId: 30 }))
        return nativeBridge.callHandler('createExportTask', JSON.stringify(params))
      }
      const { url = '' } = params.papers[0] || {}
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: `/pages/browser/browser?url=${encodeURIComponent(`${window.location.origin}/pages/export/schedule?url=${encodeURIComponent(url)}`)}` })
      }
      window.open(url)
    },
    durationModal(questionNum) {
      const pdfModal = [
        {
          name: 'loadPage',
          value: 5,
        },
        {
          name: 'domPaged',
          value: 5,
        },
        {
          name: 'dom2Content',
          value: questionNum,
        },
        {
          name: 'createPdf',
          value: 3,
        },
        {
          name: 'pdfMerge',
          value: 3,
        },
      ]
      return pdfModal.reduce((a, b) => a + b.value, 0)
    },
    durationFormat(duration) {
      const minute = Math.floor(duration / 60)
      const second = duration % 60
      return `${minute ? `${minute}分钟` : ''}${second ? `${second}秒` : ''}`
    },
    jumpVip() {
      this.closePopup()
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      if (this.isHFSApp) {
        const eventId = this.typeMap.vipEvent
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 8, eventId, data: { eventId } }))
      }
      return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
    clickExample() {
      const { name, pdf: url } = this.typeMap
      if (this.isMiniProgram)
        return jWeixin.miniProgram.navigateTo({ url: `/tabPages/document/open${uni.$u.queryParams({ name: `${name}样例`, url: encodeURIComponent(url), suffix: 'pdf' })}` })
      if (this.isHFSApp) {
        return nativeBridge.callHandler('downloadExample', JSON.stringify({ url }))
      }
      return window.open(url)
    },
    showPopup(type, params = {}) {
      this.popup = { ...this.popup, show: true, type, ...params }
    },
    closePopup() {
      this.popup.show = false
    },
    checkTicket() {
      this.ticketIsCheckTag = !this.ticketIsCheckTag
    },
    goToGrowth() {
      const targetUrl = '/pages/growth/index'
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: targetUrl })
      }
      return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 1, target: `${location.origin}${targetUrl}` }))
    },
    toPractice() {
      this.reportEvent('ks_jyfsl_Bzxlx')
      const url = `/uni_modules/yjj-fe-uni-module/examPages/onlinePractice/index?examId=${this.examId}`
      if (this.isHFSApp) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 1, target: `${location.origin}${url}` }))
      }
      return uni.navigateTo({ url })
    },
    reportEvent(event) {
      // #ifdef H5
      if (!event || typeof event !== 'string')
        return
      nativeBridge.callHandler('UmengEventParams', event)
      // #endif
    },
  },
}
</script>

<style lang="scss" scoped>
.task {
  min-height: 100vh;
  padding-top: 24rpx;
  background: #f6f6f6;
  &.hidden {
    height: 100vh;
    overflow: hidden;
  }
  &-title {
    position: relative;
    display: flex;
    align-items: center;
    color: #333333;
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 24rpx;
    padding-left: 20rpx;
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 28rpx;
      background: #00C196;
      border-radius: 4rpx;
    }
  }
  &-content {
    min-height: calc(100vh - 24rpx);
    background: #ffffff;
    border-radius: 24rpx 24rpx 0 0;
    padding-bottom: 128rpx;
    padding-bottom: calc(128rpx + env(safe-area-inset-bottom));
    &__name {
      width: 100%;
      height: 96rpx;
      display: flex;
      align-items: center;
      padding: 0 28rpx;
      box-shadow: 0rpx -1rpx 0rpx 0rpx #e6e6e6 inset;
      .edit {
        width: 32rpx;
        height: 32rpx;
        margin-right: 8rpx;
      }
      .select {
        width: 122rpx;
        height: 34rpx;
        margin-left: 12rpx;
      }
      ::v-deep .zb-dropdown-menu {
        width: fit-content;
        .zb-dropdown-menu__bar {
          height: 96rpx;
          box-shadow: none;
          background-color: transparent;
          .zb-dropdown-menu__title {
            color: #333333;
            font-size: 30rpx;
            padding: 0;
            line-height: 1;
            &--active {
              color: #333333 !important;
            }
            &::after {
              display: none;
            }
          }
        }
        .zb-dropdown-item__content {
          max-height: 332rpx;
          padding: 22rpx 28rpx 0 68rpx;
          border-radius: 0 0 24rpx 24rpx;
        }
        .zb-dropdown-item__option {
          width: 100%;
          padding: 0;
          color: #333333;
          font-size: 28rpx;
          line-height: 40rpx;
          margin-bottom: 24rpx;
          &::after {
            display: none;
          }
          .zb-cell__title {
            &.active-cell__title {
              color: #00C196 !important;
              &::after {
                border: 6rpx solid #00C196;
              }
            }
            &::after {
              content: '';
              position: absolute;
              top: 50%;
              right: 0;
              width: 28rpx;
              height: 28rpx;
              border: 1rpx solid #939393;
              border-radius: 50%;
              transform: translateY(-50%);
              box-sizing: border-box;
            }
          }
          .zb-cell__value {
            display: none;
          }
        }
      }
      .btn {
        width: 156rpx;
        height: 56rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28rpx;
        color: #ffffff;
        font-weight: 500;
        background: linear-gradient(225deg,#00e7b3, #00b78e);
        border-radius: 200rpx;
        margin-left: auto;
      }
    }
    &__subject {
      padding: 28rpx 28rpx 8rpx;
      border-bottom: 1rpx solid #e6e6e6;
      .list {
        display: flex;
        flex-wrap: wrap;
        margin-left: -16rpx;
        &-item {
          position: relative;
          width: 160rpx;
          height: 80rpx;
          font-size: 28rpx;
          color: #333333;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f6f6f6;
          border-radius: 16rpx;
          margin: 0 0 16rpx 16rpx;
          &.active {
            border: 2rpx solid #00C196;
            background: #ffffff;
          }
          &__icon {
            position: absolute;
            right: -2rpx;
            bottom: -2rpx;
            width: 30rpx;
            height: 30rpx;
          }
        }
      }
    }
    &__mode {
      padding: 28rpx 28rpx 24rpx;
      border-bottom: 1rpx solid #e6e6e6;
      .list {
        display: flex;
        align-items: center;
        justify-content: space-between;
        &-item {
          position: relative;
          width: 340rpx;
          height: 94rpx;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #f6f6f6;
          border-radius: 16rpx;
          &__name {
            font-size: 28rpx;
            color: #333333;
          }
          &__tips {
            color: #939393;
            font-size: 22rpx;
            text-align: center;
            line-height: 32rpx;
          }
          &__right {
            position: absolute;
            right: 0;
            top: 0;
            width: 56rpx;
            height: 28rpx;
            color: #939393;
            font-size: 18rpx;
            font-weight: 500;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #dadada;
            border-radius: 0rpx 10rpx 0rpx 16rpx;
          }
          &__icon {
            position: absolute;
            right: -2rpx;
            bottom: -2rpx;
            width: 30rpx;
            height: 30rpx;
          }
          &.active {
            border: 2rpx solid #00C196;
            background: #ffffff;
            .list-item {
              &__right {
                color: #ffffff;
                background: #00C196;
              }
            }
          }
        }
      }
    }
    &__tips {
      padding: 50rpx 28rpx;
      .pic {
        width: 100%;
      }
    }
  }
  &-button {
    width: 100%;
    height: 128rpx;
    height: calc(128rpx + env(safe-area-inset-bottom));
    position: fixed;
    left: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #ffffff;
    padding: 20rpx 30rpx;
    box-shadow: 0rpx -4rpx 12rpx 0rpx rgba(0,0,0,0.03);
    &__btn {
      width: 568rpx;
      height: 88rpx;
      color: #ffffff;
      font-size: 30rpx;
      font-weight: 500;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(225deg,#00e7b3, #00b78e);
      border-radius: 44rpx;
    }
    &__sample {
      width: 88rpx;
      height: 72rpx;
      margin-top: 8rpx;
    }
  }
  &-ticket {
    &__gif {
      position: fixed;
      bottom: 400rpx;
      right: 20rpx;
      width: 200rpx;
      height: 200rpx;
    }
  }
  &-popup {
    position: relative;
    width: 600rpx;
    background: #ffffff;
    border-radius: 60rpx;
    padding: 48rpx 64rpx 32rpx;
    padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
    &__title {
      font-size: 36rpx;
      font-weight: bold;
      color: #333333;
      margin-bottom: 32rpx;
      text-align: center;
    }
    &__content {
      font-size: 30rpx;
      color: #333333;
      line-height: 42rpx;
      .active {
        color: #00C196;
        font-weight: 500;
      }
    }
    &__container {
      background: #f6f6f6;
      border-radius: 20rpx;
      padding: 18rpx 16rpx 18rpx 18rpx;
      font-size: 28rpx;
      color: #333333;
      .desc {
        display: flex;
        margin-bottom: 20rpx;
        &-title {
          white-space: nowrap;
          color: #939393;
        }
        &-name {
          color: #333333;
        }
      }
      :last-child {
        margin-bottom: 0;
      }
    }
    &__check {
      display: flex;
      align-items: center;
      margin-top: 16rpx;
      .icon {
        width: 30rpx;
        height: 30rpx;
      }
      .count {
        font-size: 24rpx;
        margin-left: 8rpx;
        text-align: left;
        color: #939393;
        .active {
          color: #00C196;
        }
      }
    }
    &__tips {
      color: #ff0000;
      font-size: 22rpx;
      margin: 38rpx 0 16rpx;
    }
    &__btn {
      width: 236rpx;
      height: 72rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 500;
      background: linear-gradient(225deg,#00e7b3, #00b78e);
      border-radius: 36rpx;
      margin: 0 auto;
    }
    &__close {
      position: absolute;
      top: 35rpx;
      right: 40rpx;
      z-index: 1;
    }
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      width: 252rpx;
      height: 166rpx;
      opacity: 0.08;
      background: #67fffe;
      border-radius: 50%;
      filter: blur(100rpx);
    }
    &::after {
      content: '';
      position: absolute;
      right: 0;
      top: 0;
      width: 302rpx;
      height: 316rpx;
      opacity: 0.1;
      background: #00C196;
      border-radius: 50%;
      filter: blur(100rpx);
    }
    &.vip {
      width: 100%;
      padding: 28rpx 34rpx 24rpx;
      padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
      border-radius: 44rpx 44rpx 0 0;
      .task-popup {
        &__title {
          margin-bottom: 28rpx;
        }
        &__content {
          margin-bottom: 94rpx;
          padding: 0 32rpx;
          .desc {
            font-size: 28rpx;
            color: #333333;
            line-height: 40rpx;
            margin-bottom: 36rpx;
          }
          .pic {
            width: 100%;
          }
        }
        &__btn {
          width: 682rpx;
          height: 84rpx;
          background: linear-gradient(225deg,#00e7b3, #00b78e);
          border-radius: 42rpx;
        }
        &__close {
          top: 28rpx;
          right: 34rpx;
        }
        &::before {
          width: 316rpx;
          height: 166rpx;
          opacity: 0.08;
          background: #67fffe;
          border-radius: 50%;
          filter: blur(100rpx);
        }
        &::after {
          width: 378rpx;
          height: 316rpx;
          opacity: 0.1;
          background: #00C196;
          border-radius: 50%;
          filter: blur(100rpx);
        }
      }
    }
  }
}
</style>
