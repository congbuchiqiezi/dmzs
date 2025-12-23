<template>
  <view class="paper" :class="{ noVip: showVip && !isMember }">
    <u-sticky :custom-nav-height="0">
      <view class="paper-subjects">
        <u-tabs
          line-height="6rpx" line-width="30rpx" :scrollable="true" :list="papers" :inactive-style="inactiveStyle"
          :active-style="activeStyle" line-color="#00C196" key-name="subject" @change="change"
        />
      </view>
    </u-sticky>
    <view class="menu">
      <view v-for="(item, index) in menu" :key="index" class="menu-item" :class="{ active: index === menuIndex }">
        <view
          v-if="index === menuIndex" class="bg"
          :style="{ justifyContent: ['flex-start', 'center', 'flex-end'][menuIndex] }"
        >
          <img class="icon" :src="tabIcon[index]">
        </view>
        <view class="menu-item-text" @click.stop="menuClick(index)">
          {{ item.name }}
        </view>
      </view>
    </view>
    <view class="paper-pic">
      <template v-if="loading">
        <view class="data-loading">
          <u-loading-icon :show="true" />
        </view>
      </template>
      <template v-else>
        <view v-if="currentMenu.value && currentMenu.value.length" class="paper-pic-item" :class="currentMenu.class">
          <QuesCorrect />
          <template v-if="menuIndex === 2">
            <Subtopic :current="currentMenu.value" />
          </template>
          <template v-else>
            <view v-for="(item, index) in currentMenu.value" :key="index">
              <view v-if="index !== 0" class="line" />
              <img :src="item" style="width: 100%" @click="currentMenu.click(index)">
            </view>
          </template>
        </view>
        <NoPicDefault v-else :index="menuIndex" :exam-brief="examBrief">
          <view v-if="menuIndex === 0" class="kf-btn" @click="tokfu">
            联系客服
          </view>
        </NoPicDefault>
      </template>
    </view>
    <PaperRemarks v-if="showRemarks" :urls="curAnswerPicture.url" :exam-paper="curAnswerPicture" :config="options" @success="handlerSuccess" />
    <image v-if="loadFinal && showVip && !visible" class="vip" src="../../static/paper/vip_bg.png" mode="widthFix" @click="openVip('ks_yjdtkxtf_ljkt_pay')" />
  </view>
</template>

<script>
import quesCorrect from './components/quesCorrect.vue'
import noPicDefault from './components/noPicDefault.vue'
import subtopic from './components/subtopic.vue'
import paperRemarks from './components/paperRemarks.vue'
import { isHFSApp, isHFSStudent, isHarmony, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { QuesCorrect: quesCorrect, NoPicDefault: noPicDefault, Subtopic: subtopic, PaperRemarks: paperRemarks },
  data() {
    return {
      options: {},
      itemStyle: {
        width: 'auto',
        minWidth: '60rpx',
      },
      loading: true,
      tabIcon: [require('../../static/paper/icon_tab_selected.png'), require('../../static/paper/icon_center_tab_selected.png'), require('../../static/paper/icon_last_tab_selected.png')],
      examBrief: {},
      activeStyle: {
        fontWeight: 'bold',
        fontSize: '30rpx',
        color: '#00C196',
      },
      inactiveStyle: {
        fontSize: '30rpx',
        color: '#939393',
      },
      paperIndex: 0,
      menuIndex: 0,
      imagesCache: {},
      subtopicCache: {},
      loadFinal: false,
    }
  },
  computed: {
    showVip() {
      if (isHFSStudent()) {
        return false
      }
      return true
    },
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    isMember() {
      return this.userInfo.isMember || false
    },
    isHFSApp() {
      return isHFSApp()
    },
    isMiniProgram() {
      return isMiniProgram()
    },
    isHarmony() {
      return isHarmony()
    },
    examId() {
      return this.options.examId || ''
    },
    menu() {
      return [
        {
          name: '原卷',
          value: this.paperPic,
          class: 'left',
          click: this.openLargeUrl,
          loadingStyle: {
            'border-top-right-radius': '24rpx',
          },
        },
        {
          name: '答题卡',
          value: this.paperCard,
          class: '',
          click: this.openLargeAnswerSheet,
          loadingStyle: {
            'border-radius': '24rpx',
          },
        },
        {
          name: '小题分',
          value: this.subtopic,
          class: 'last',
          click: () => {},
          loadingStyle: {
            'border-top-left-radius': '24rpx',
          },
        },
      ]
    },
    currentMenu() {
      return this.menu[this.menuIndex]
    },
    papers() {
      const { papers = [] } = this.examBrief || {}
      return papers
    },
    curPaper() {
      return this.papers[this.paperIndex] || {}
    },
    paperId() {
      const { paperId = '' } = this.curPaper || {}
      return paperId
    },
    curAnswerPicture() {
      const { answerPicture = {} } = this.curPaper || {}
      return answerPicture
    },
    curImagesCache() {
      return this.imagesCache[this.paperId] || {}
    },
    showRemarks() {
      const { url = [] } = this.curAnswerPicture
      const { url: cacheUrl = [] } = this.curImagesCache
      return (!this.isHFSApp || this.isHarmony) && this.menuIndex === 1 && url.length !== cacheUrl.length
    },
    // 原卷
    paperPic() {
      return this.curImagesCache.paperPic || []
    },
    // 答题卡
    paperCard() {
      return this.curImagesCache.url || []
    },
    // 小题分
    subtopic() {
      return this.subtopicCache[this.paperId] || []
    },
    visible() {
      return this.examBrief.visible === 1
    },
  },
  async onLoad(options) {
    window.getAnswerCardImage = this.getAnswerCardImage
    window.getOriginImage = this.getOriginImage
    this.options = options
    this.menuIndex = +options.tab
    await this.getExamBrief()
    await this.getPaperAnswerPicture()
    await this.getExamQuestionDetail()
  },
  methods: {
    openVip(eventId) {
      if (this.isHFSApp) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 8, eventId, data: { eventId } }))
      }
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
      }
      return uni.navigateTo({ url: '/uni_modules/yjj-fe-uni-module/memberPages/member/member' })
    },
    getOriginImage(json) {
      this.getImage(json, 'paperPic')
    },
    getAnswerCardImage(json) {
      this.getImage(json, 'url')
    },
    getImage(json, type) {
      const { paperId = '', base64Image = '' } = JSON.parse(json)
      const images = this.curAnswerPicture[type]
      const imagesCache = this.imagesCache[paperId][type]
      imagesCache.push(URL.createObjectURL(this.base64toBlob(base64Image)))
      imagesCache.length === images.length && (this.loading = false)
    },
    base64toBlob(base64, type = 'application/octet-stream') {
      const bstr = atob(base64)
      let n = bstr.length
      const u8arr = new Uint8Array(n)
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n)
      }
      return new Blob([u8arr], { type })
    },
    async getExamQuestionDetail() {
      if (this.menuIndex !== 2 || this.subtopicCache[this.paperId])
        return
      this.loading = true
      const { data = [] } = await uni.$http.get(`/v3/exam/${this.examId}/papers/${this.paperId}/question-list`)
      this.$set(this.subtopicCache, this.paperId, data)
      this.loading = false
    },
    openLargeUrl(index) {
      const { paperPic = [] } = this.curAnswerPicture
      if (this.isHFSApp && !this.isHarmony) {
        return nativeBridge.callHandler('openLargeImage', JSON.stringify({ index, pictures: paperPic }))
      }
      return uni.previewImage({ urls: paperPic, current: index })
    },
    openLargeAnswerSheet(index) {
      if (this.isHFSApp && !this.isHarmony) {
        return nativeBridge.callHandler('openLargeAnswerSheet', JSON.stringify({ examId: this.examId, index, ...this.curAnswerPicture }))
      }
      const { url = [] } = this.curImagesCache
      return uni.previewImage({ urls: url, current: index })
    },
    async getExamBrief() {
      try {
        const res = await uni.$http.get(`/v3/exam/${this.examId}/brief`, { withSubPapers: 1 })
        this.examBrief = res.data || {}
        this.loadFinal = true
      }
      // eslint-disable-next-line unused-imports/no-unused-vars
      catch (error) {
        this.loadFinal = true
      }
    },
    changeImage() {
      this.loading = true
      const { url = [], paperPic = [] } = this.curAnswerPicture
      const { url: cacheUrl = [], paperPic: cachePaperPic = [] } = this.curImagesCache
      const menuMap = {
        0: () => {
          if (cachePaperPic.length)
            return (this.loading = false)
          if (!paperPic.length || !this.isHFSApp || this.isHarmony) {
            this.imagesCache[this.paperId].paperPic = paperPic
            return (this.loading = false)
          };
          return nativeBridge.callHandler('loadOriginImage', JSON.stringify({ paperId: this.paperId, url: paperPic, ratio: '0.5' }))
        },
        1: () => {
          if (cacheUrl.length || !url.length)
            return (this.loading = false)
          if (this.isHFSApp && !this.isHarmony) {
            return nativeBridge.callHandler('answerSheet', JSON.stringify({ paperId: this.paperId, examId: this.examId, ...this.curAnswerPicture }))
          }
        },
        2: () => {
          this.loading = false
        },
      }
      menuMap[this.menuIndex]()
    },
    async getPaperAnswerPicture() {
      if (this.imagesCache[this.paperId])
        return this.changeImage()
      this.loading = true
      const { paperId = '', pid = '' } = this.curPaper
      const res = await uni.$http.get(`/v3/exam/${this.examId}/papers/${paperId}/answer-picture`, { pid })
      const { papers = [] } = this.examBrief || {}
      papers[this.paperIndex] && this.$set(papers[this.paperIndex], 'answerPicture', res.data || {})
      this.$set(this.imagesCache, paperId, { url: [], paperPic: [] })
      this.changeImage()
    },
    tokfu() {
      // #ifdef H5
      if (this.isMiniProgram) {
        return jWeixin.miniProgram.navigateTo({ url: '/pages/wechat/wechatService' })
      }
      // #endif
      window.open(feConfig.customerServiceLink)
    },
    change({ index }) {
      if (this.paperIndex === index)
        return
      this.paperIndex = index
      setTimeout(async () => {
        await this.getPaperAnswerPicture()
        await this.getExamQuestionDetail()
      }, 0)
    },
    menuClick(index) {
      if (this.menuIndex === index)
        return
      this.menuIndex = index
      this.changeImage()
      this.getExamQuestionDetail()
    },
    handlerSuccess(path, index) {
      const images = this.curAnswerPicture.url
      const imagesCache = this.imagesCache[this.paperId].url
      this.$set(imagesCache, index, path)
      imagesCache.length === images.length && (this.loading = false)
    },
    reportEventParams(event) {
      if (!event || typeof event !== 'string')
        return
      if (this.isHFSApp) {
        return nativeBridge.callHandler('UmengEventParams', event)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.paper {
  width: 100%;
  min-height: 100%;
  padding-bottom: 60rpx;
  background: #f4f4f4;

  &-subjects {
    background: white;
    height: 100rpx;
    z-index: 100;
  }

  .menu {
    margin: 28rpx 28rpx 0;
    display: flex;
    position: relative;

    &-item {
      height: 64rpx;
      display: flex;
      justify-content: center;
      flex: 1;
      text-align: center;
      background: #f7f7f7;
      font-size: 26rpx;
      color: #939393;
      border-radius: 24rpx 24rpx 0 0;

      &-text {
        height: 100%;
        width: 100%;
        display: flex;
        justify-content: center;
        padding-top: 16rpx;
        z-index: 100;
      }

      .bg {
        position: absolute;
        display: flex;
        justify-content: center;
        width: 100%;
        left: 0;
        height: 100%;
        text-align: center;
      }

      .icon {
        left: 0;
        bottom: 0;
        height: 100%;
        width: 36%;
      }
    }

    .active {
      background: transparent;
      font-size: 30rpx;
      color: #333333;
    }
  }

  &-pic {
    display: flex;
    flex-direction: column;
    margin: 0 28rpx 42rpx;
    background: #f7f7f7;

    &-item {
      background: white;
      border-radius: 24rpx 24rpx 0 0;
      &.left {
        border-radius: 0 24rpx 0 0;
      }

      &.last {
        border-radius: 24rpx 0 0 0;
      }
    }

    .line {
      width: 100%;
      height: 2rpx;
      margin: 16rpx 0;
      border: 1rpx solid #ededed;
    }

    .kf-btn {
      width: 300rpx;
      height: 74rpx;
      background: linear-gradient(225deg,#00e7b3, #00b78e);
      border-radius: 38rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 30rpx;
      color: white;
    }

    .data-loading {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);

      img {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 346rpx;
        height: 160rpx;
      }
    }
  }
  .vip {
    width: 100%;
    position: fixed;
    left: 0;
    bottom: 0;
    box-shadow: 0 -4rpx 16rpx 0 rgba(0,0,0,0.06);
  }
  &.noVip {
    padding-bottom: 300rpx;
  }
}
</style>
