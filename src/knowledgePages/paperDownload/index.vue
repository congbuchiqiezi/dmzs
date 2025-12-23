<template>
  <view class="index">
    <view class="index-header" :class="{ student: !isHFSParent || !adsList.length }">
      <u-swiper v-if="isHFSParent && adsList.length" height="160rpx" :list="adsList" key-name="picUrl" indicator indicator-mode="dot" @click="clickSwiper" />
      <view class="index-column">
        <view class="index-column__item" @click="jumpPreviousPaper">
          <image class="icon" src="../static/paper/school_paper.png" />
          <view class="content">
            <view class="title">
              本校往届真卷
            </view>
            <view class="desc">
              共{{ previousNum }}套
            </view>
          </view>
        </view>
        <view class="index-column__item" @click="jumpMyPaper">
          <image class="icon" src="../static/paper/my_paper.png" />
          <view class="content">
            <view class="title">
              我的试卷
            </view>
            <view class="desc">
              vip会员，无限下载
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="index-sticky">
      <view class="dropdown" @touchmove.stop.prevent>
        <view class="address" @click="changeArea">
          <text class="text">
            {{ city }}
          </text><u-icon name="arrow-down-fill" size="22rpx" color="#333333" />
        </view>
        <zb-dropdown-menu ref="dropdown" @toggle-item="dropdownClick">
          <zb-dropdown-item v-model="params.grade" name="grade" :options="grades" @change="changeGrade" />
          <zb-dropdown-item v-model="params.type" name="type" :options="types" @change="changeType" />
          <zb-dropdown-item v-model="params.year" name="year" :options="years" @change="changeYear" />
        </zb-dropdown-menu>
      </view>
      <view class="tabs">
        <Tabs :list="subjects" :current="current" @change="subjectClick" />
      </view>
    </view>
    <view class="index-list">
      <template v-if="paperData.list.length">
        <view v-for="(item, index) in paperData.list" :key="index" @click="jumpDetail(item)">
          <PaperItem :paper="item">
            <template #desc>
              <view class="index-list__item">
                <view>{{ item.view_times }}人浏览过</view>
                <view>{{ item.download_times }}人下载</view>
                <view v-if="item.buyed === 1" class="download">
                  已购买
                </view>
                <view v-else style="width: 105rpx" />
              </view>
            </template>
          </PaperItem>
        </view>
      </template>
      <Empty v-else margin-top="280rpx" />
    </view>
    <view v-if="!isMember && showTicketPopTag && !isMiniProgram" class="detail-ticket">
      <TicketPop name="试卷下载券" :count="ticketInfo.count" @go-to-growth="goToGrowth" />
    </view>
    <GrowthTask :task-id="taskId" :show="taskShow" :msg="taskMsg" btn-txt="去下载" @todo="todo" />
    <u-popup :show="popup.show" :mode="popup.mode" :duration="popup.duration" :close-on-click-overlay="popup.closeOnClickOverlay" @close="popupClose" @touchmove.stop.prevent>
      <view class="index-popup">
        <SelectArea ref="selectArea" :area-info="areaInfo" @change="areaChange" />
      </view>
    </u-popup>
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import paperItem from '../components/paperItem.vue'
import empty from '../../components/empty.vue'
import selectArea from '../../components/selectArea.vue'
import growthTask from '../../components/growthTask.vue'
import ticketPop from '../../components/ticketPop.vue'
import { isHFSApp, isHFSParent, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'
import { PaperGrade } from '@/enums'

export default {
  components: { Tabs: tabs, PaperItem: paperItem, Empty: empty, SelectArea: selectArea, GrowthTask: growthTask, TicketPop: ticketPop },
  data() {
    return {
      taskId: 15,
      taskShow: false,
      taskMsg: '',
      adsList: [],
      previousNum: 0,
      profile: {},
      areaInfo: [],
      filters: [],
      years: [],
      params: {
        grade: '',
        type: '',
        year: '',
        subject: '',
      },
      current: 0,
      paperData: {
        page: 1,
        total: 0,
        list: [],
      },
      stickyTop: 0,
      ticketData: {
        code: 2020,
        name: '试卷下载券',
      },
      ticketInfo: {},
      showTicketPopTag: false,
      popup: {
        show: false,
        mode: 'top',
        duration: 200,
        closeOnClickOverlay: true,
      },
    }
  },
  onShow() {
    // nativeBridge.callHandler('taskStatus', JSON.stringify({ taskId: this.taskId }), (res) => {
    //   if (Number.parseInt(res) !== 1) {
    //     this.taskShow = false
    //   }
    //   else {
    //     uni.$http.get('/v3/grow/task-status', { taskId: this.taskId }).then((res) => {
    //       const { code = 0, data = {} } = res || {}
    //       this.taskMsg = data.message || ''
    //       this.taskShow = this.taskMsg.length > 0
    //       code === 0 && !this.taskShow && nativeBridge.callHandler('taskStatus', JSON.stringify({ taskId: this.taskId, show: 0 }))
    //     }).catch(() => {
    //       this.taskShow = false
    //     })
    //   }
    // })
    // this.getTicketRight()
  },
  computed: {
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    isMember() {
      return this.userInfo.isMember
    },
    isHFSParent() {
      return isHFSParent()
    },
    isMiniProgram() {
      return isMiniProgram()
    },
    city() {
      const { region = {} } = this.profile
      const { city = '', province = '' } = region
      const municipality = ['北京', '上海', '天津', '重庆']
      if (municipality.includes(province))
        return `${province}${city ? `-${city}` : ''}`
      return city || province || '全国'
    },
    bookProfile() {
      return this.profile.book_profile || {}
    },
    grades() {
      return this.filters.map(v => ({ text: v.grade, value: v.grade }))
    },
    subjects() {
      const { subjects = [] } = this.filters.find(v => v.grade === this.params.grade) || {}
      return subjects.map(v => ({ subject: v }))
    },
    types() {
      const { type = [] } = this.filters.find(v => v.grade === this.params.grade) || {}
      return [{ text: '全部类型', value: '' }].concat(type.map(v => ({ text: v, value: v })))
    },
    stage() {
      const m = new Date().getMonth()
      return (m > 1 && m < 6) ? '下' : '上'
    },
  },
  async onLoad() {
    // this.isHFSParent && this.getAdvert()
    await this.init()
    this.getPreviousPaper()
    this.getAreaInfo()
    uni.$on('buyed', this.handleBuyed)
  },
  methods: {
    clickSwiper(index) {
      const data = this.adsList[index]
      if (!data)
        return null
      nativeBridge.callHandler('adJump', JSON.stringify(data))
    },
    todo() {
      if (this.paperData.list && this.paperData.list.length > 0) {
        this.jumpDetail(this.paperData.list[0])
      }
      else {
        uni.showToast({ title: '该页面暂无数据，请重新筛选', icon: 'none' })
      }
    },
    pageScroll() {
      uni.pageScrollTo({
        scrollTop: this.stickyTop,
        duration: 100,
      })
    },
    popupClose() {
      this.popup.show = false
    },
    dropdownClick() {
      this.popupClose()
      this.$refs.dropdown.style.top = '78rpx'
      this.pageScroll()
    },
    changeArea() {
      this.popup.show = !this.popup.show
      this.pageScroll()
      this.popup.show && this.$nextTick(() => {
        this.$refs.selectArea.personalSetting(this.profile)
      })
    },
    areaChange(region) {
      this.$set(this.profile, 'region', region)
      this.popupClose()
      this.resetData()
    },
    changeGrade() {
      this.current = 0
      this.params.type = this.types[0].value
      this.params.subject = this.subjects[0].subject
      this.resetData()
    },
    changeType() {
      this.resetData()
    },
    changeYear() {
      this.resetData()
    },
    subjectClick({ subject, index }) {
      if (this.params.subject === subject)
        return
      this.params.subject = subject
      this.current = index
      this.resetData()
    },
    async init() {
      await this.getSetting()
      await this.getFilter()
      const { grade = '' } = this.bookProfile
      const paperGrade = PaperGrade[grade]
      this.params.grade = paperGrade ? `${paperGrade}${this.stage}` : this.grades[0].value
      const query = uni.createSelectorQuery().in(this)
      query.select('.index-sticky').boundingClientRect((data) => {
        this.stickyTop = data.top
      }).exec()
    },
    // 获取智能营销广告
    getAdvert() {
      const { grade, schoolId: schoolid } = this.studentInfo
      const { userId: userid, userTag } = this.userInfo
      const url = `${feConfig.api.znyx}/api/ads/user/plan/list-v2`
      const params = {
        grade,
        project_id: feConfig.parentProId,
        schoolid,
        slot_id: feConfig.paperSlotId,
        user_tag: userTag,
        userid,
      }
      uni.$http.get(url, params).then((res) => {
        this.adsList = res.data
      })
    },
    // 获取个人设置（区域年级教材）
    async getSetting() {
      try {
        const res = await uni.$http.get('/tiku_api_proxy/v1/books/profile')
        this.profile = res.data
      }
      catch (err) {
        if (err.code === 4122) {
          return this.changeVersion()
        }
        return uni.$u.toast(err.msg || '获取个人设置失败')
      }
    },
    // 获取筛选项
    async getFilter() {
      const res = await uni.$http.get('/tiku_api_proxy/v1/exampapers/filters')
      const { filters = [], years = [] } = res.data
      this.filters = filters
      this.years = [{ text: '全部时间', value: '' }].concat(years.sort((a, b) => b - a).map(v => ({ text: v, value: v })))
    },
    // 获取试卷列表
    async getPaperList() {
      const { total: paperTotal, page } = this.paperData
      const { grade, type, year: to_year, subject } = this.params
      const { region = {} } = this.profile
      const { city = '', province = '' } = region
      const params = {
        subject,
        grade,
        type,
        to_year: `${to_year}`,
        limit: 10,
        offset: (page - 1) * 10,
        sort_by: 'year',
        provinces: [{ name: province === '全国' ? '' : province, cities: [city] }],
      }
      if (paperTotal && page - 1 >= paperTotal / 10) {
        return uni.$u.toast('没有更多了')
      }
      const res = await uni.$http.post('/tiku_api_proxy/v1/exampapers/by_search', params)
      const { exampapers = [], total_num: total = 0 } = res.data
      this.paperData.list = this.paperData.list.concat(exampapers)
      this.paperData.total = total
    },
    // 获取本校往届真卷
    async getPreviousPaper() {
      const params = {
        grade: this.bookProfile.grade,
        subject: '',
        limit: 0,
        offset: 0,
      }
      uni.$http.get('/tiku_api_proxy/v1/aplus/papers', params).then((res) => {
        const { total_num: total = 0 } = res.data
        this.previousNum = total
      })
    },
    // 获取省市信息
    async getAreaInfo() {
      const res = await uni.$http.get('/kb_api/v2/regions/simple')
      const { region = {} } = res.data
      this.areaInfo = region.children || []
      this.areaInfo.unshift({ name: '全国', domain: '直辖市' })
    },
    // 获取指定功能券权益
    async getTicketRight() {
      const res = await uni.$http.get(`/v3/grow/ticket/right?code=${this.ticketData.code}`)
      this.ticketInfo = res.data || {}
      this.showTicketPopTag = true
    },
    resetData() {
      this.paperData = {
        page: 1,
        total: 0,
        list: [],
      }
      this.getPaperList()
    },
    jumpPreviousPaper() {
      if (this.isMember) {
        return uni.navigateTo({
          url: '/knowledgePages/paperDownload/previousPaper',
          success: (res) => {
            res.eventChannel.emit('previousPaper', { grade: this.bookProfile.grade, subjects: this.subjects.map((v) => { return { subject: v.subject } }), years: this.years })
          },
        })
      }
      if (isHFSApp()) {
        const eventId = 'sjxz_sy_bxwjzj_pay'
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 8, eventId, data: { eventId } }))
      }
      if (isMiniProgram()) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
    jumpMyPaper() {
      return uni.navigateTo({
        url: '/knowledgePages/paperDownload/myPaper',
        success: (res) => {
          res.eventChannel.emit('myPaper', { subjects: this.subjects.map((v) => { return { subject: v.subject } }) })
        },
      })
    },
    jumpDetail(item) {
      const { id, name, buyed } = item
      return uni.navigateTo({
        url: `/knowledgePages/paperDetail/detail${uni.$u.queryParams({ id, name, buyed })}`,
      })
    },
    goToGrowth() {
      const targetUrl = '/pages/growth/index'
      if (isMiniProgram()) {
        return jWeixin.miniProgram.navigateTo({ url: targetUrl })
      }
      return uni.navigateTo({ url: targetUrl })
    },
    handleBuyed(data) {
      const { list } = this.paperData
      const index = list.findIndex(v => v.id === +data.id)
      index > -1 && this.$set(list[index], 'buyed', 1)
    },
    changeVersion() {
      return uni.navigateTo({
        url: '/pages/edit/editInfo?back=true',
        events: {
          profileChange: async () => {
            await this.init()
            this.getPreviousPaper()
          },
        },
      })
    },
  },
  onReachBottom() {
    this.paperData.page++
    this.getPaperList()
  },
}
</script>

<style lang="scss" scoped>
.index {
  min-height: calc(100vh + 440rpx);
  padding-bottom: 40rpx;
  background: #f6f6f6;

  &-header {
    padding: 37rpx 28rpx 0;
    background: #fff;

    &.student {
      padding-top: 0;
    }
  }

  &-column {
    padding: 18rpx 0 18rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;

    &__item {
      position: relative;

      .icon {
        width: 338rpx;
        height: 140rpx;
      }

      .content {
        position: absolute;
        left: 0;
        top: 0;
        padding: 26rpx 24rpx 28rpx;

        .title {
          font-size: 32rpx;
          font-weight: 500;
          margin-bottom: 6rpx;
          color: #FFFFFF;
        }

        .desc {
          font-size: 26rpx;
          color: #FFFFFF;
          opacity: 0.7;
        }
      }
    }
  }

  &-sticky {
    position: sticky;
    top: 0;
    left: 0;
    z-index: 10;
    height: 196rpx;
    background: #ffffff;
    box-shadow: 0rpx 1rpx 0rpx 0rpx #eeeeee inset;

    ::v-deep .zb-dropdown-menu {
      flex: 1;

      .zb-dropdown-menu__bar {
        height: 76rpx;
        background-color: transparent;
        box-shadow: none;

        .zb-dropdown-menu__title {
          font-size: 30rpx;
          color: #333333;

          &--active {
            color: #00C196 !important;
          }

          &::after {
            right: -5rpx;
            border-width: 6rpx;
          }
        }
      }

      .zb-dropdown-item__content {
        padding: 20rpx 0;
      }

      .zb-cell {
        font-size: 26rpx;
        color: #282423;
        width: 216rpx;
        display: inline-flex;
        text-align: center;
        padding: 0;
        margin: 10rpx 20rpx;
        line-height: 1.5;

        &:nth-child(3n - 1) {
          margin: 0 10rpx;
        }

        &::after {
          display: none;
        }

        &__title {
          padding: 10rpx;
          border: 1rpx solid #eeeeee;
          border-radius: 40rpx;
        }
      }

      .active-cell__title {
        color: #ffffff !important;
        background: #00C196 !important;
        border-color: #00C196 !important;
      }

      .zb-cell__value {
        display: none;
      }
    }

    .dropdown {
      display: flex;
      padding: 0 30rpx;
      background: #ffffff;
      border-bottom: 2rpx solid #f6f6f6;
      box-shadow: 0rpx 1rpx 0rpx 0rpx #eeeeee inset;

      .address {
        height: 76rpx;
        font-size: 30rpx;
        color: #282423;
        display: flex;
        align-items: center;
        justify-content: center;

        .text {
          margin-right: 5rpx;
        }
      }
    }

    .tabs {
      padding: 0 30rpx;
      background: #fff;
    }
  }

  &-list {
    padding: 30rpx;

    &__item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 26rpx;
      color: #939393;

      .download {
        color: #00C196;
        font-size: 26rpx;
        background: #fff6e1;
        border-radius: 26rpx;
        padding: 3rpx 17rpx;
      }
    }
  }

  ::v-deep .u-popup {
    .u-transition {
      top: 78rpx !important;
    }
  }

  &-popup {
    height: 60vh;
  }
}
</style>
