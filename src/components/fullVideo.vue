<template>
  <view class="full-video">
    <video id="pointVideo" class="pointVideo" :src="play.url" :title="play.name" :enable-play-gesture="true" :show-casting-button="true" :show-mute-btn="true" :show-screen-lock-button="true" :show-snapshot-button="true" :vslide-gesture-in-fullscreen="true" autoplay controls @fullscreenchange="fullscreenchange" />
    <view class="video-list">
      <view v-for="(item, index) in videoList" :key="index" class="video-list__item" @click="playVideo(item)">
        <image class="bg" src="../static/fullVideo/knowledge_base_kno_video.png" mode="" />
        <view class="text one-txt-cut">
          {{ item.name }}
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { isHFSApp, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  props: {
    videoList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      play: {
        url: '',
        name: '',
      },
      videoContext: null,
    }
  },
  methods: {
    async playVideo(item) {
      let play = {}
      if (item.from === 'dezhi') {
        const urlParams = this.urlParser(item.url)
        const res = await this.getCourseDetail(urlParams.params.sectionId)
        play = { url: res.src, name: item.name }
      }
      else {
        const res = await this.getVideosInfo(item.id)
        const { data_url: url, name } = res
        play = { url, name }
      }
      if (isMiniProgram()) {
        const { url: src, name: title } = play
        return jWeixin.miniProgram.navigateTo({ url: `/tabPages/video/player${uni.$u.queryParams({ src, title })}` })
      }
      if (isHFSApp()) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 48, data: play }))
      }
      this.play = play
      !this.videoContext && (this.videoContext = uni.createVideoContext('pointVideo', this))
      this.videoContext.requestFullScreen({ direction: 90 })
    },
    async getVideosInfo(id) {
      try {
        const res = await uni.$http.get(`/v2/knowledge-base/videos/${id}`)
        return res.data
      }
      // eslint-disable-next-line unused-imports/no-unused-vars
      catch (err) {
        uni.$u.toast('找不到有效的视频地址')
      }
    },
    async getCourseDetail(sectionId) {
      try {
        const res = await uni.$http.get('/api/v3/micro-course/section/video', {
          params: {
            section_id: sectionId,
            domain: 'https://hfs.yunxiao.com',
            isApp: 1,
            platformSource: 1,
          },
        })
        return res.data
      }
      // eslint-disable-next-line unused-imports/no-unused-vars
      catch (err) {
        uni.$u.toast('找不到有效的视频地址')
      }
    },
    urlParser(url, mark = '?', hyphen = '&', keys = '=') {
      const obj = {}
      const res = decodeURIComponent(url).split(mark)
      res[1] && res[1].split(hyphen).forEach((v) => {
        const [key, value] = v.split(keys)
        obj[key] = value
      })
      return {
        url: res[0],
        params: obj,
      }
    },
    fullscreenchange(e) {
      e.detail.fullScreen ? this.videoContext.play() : this.videoContext.pause()
    },
  },
}
</script>

<style lang="scss" scoped>
.full-video {
  position: relative;
  .pointVideo {
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
  }
  .video-list {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    &__item {
      position: relative;
      width: 330rpx;
      height: 147rpx;
      margin-bottom: 30rpx;
      .bg {
        width: 100%;
        height: 100%;
      }
      .text {
        width: 100%;
        font-size: 22rpx;
        color: #FFFFFF;
        background: rgba(0, 0, 0, 0.5);
        padding: 5rpx 5rpx;
        position: absolute;
        bottom: 0;
        left: 0;
      }
    }
  }
}
</style>
