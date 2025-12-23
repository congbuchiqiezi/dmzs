<template>
  <view class="card">
    <view class="card-title">
      {{ cardData.name }}
    </view>
    <view class="card-content">
      <view v-for="(item, index) in cardData.contents" :key="index" class="card-content__item">
        <view class="title">
          {{ item.name }}
        </view>
        <HtmlRender :content="item.content" />
      </view>
      <view v-if="cardData.videos && cardData.videos.length" class="card-content__item">
        <view class="title">
          讲解视频
        </view>
        <FullVideo :video-list="cardData.videos" />
      </view>
    </view>
  </view>
</template>

<script>
import fullVideo from '../../components/fullVideo.vue'
import htmlRender from '../../components/htmlRender.vue'

export default {
  components: { FullVideo: fullVideo, HtmlRender: htmlRender },
  data() {
    return {
      cardData: {},
    }
  },
  async onLoad(options) {
    await this.getCardData(options.id)
  },
  methods: {
    async getCardData(id) {
      const res = await uni.$http.get(`/v2/knowledge-base/knowledges/${id}`)
      this.cardData = res.data
    },
  },
}
</script>

<style lang="scss" scoped>
.card {
  min-height: 100vh;
  &-title {
    font-size: 30rpx;
    color: #FFFFFF;
    background: #FFBF00;
    height: 120rpx;
    margin-bottom: 10rpx;
    display: flex;
    align-items: center;
    padding-left: 30rpx;
  }
  &-content {
    padding: 0 30rpx;
    &__item {
      font-size: 28rpx;
      padding: 30rpx 0;
      line-height: 54rpx;
      border-bottom: 1rpx solid #E5E5E5;
      &:last-child {
        border-bottom: none;
      }
      .title {
        position: relative;
        color: #333333;
        font-size: 30rpx;
        margin: 0 0 20rpx 20rpx;
        &::before {
          content: '';
          position: absolute;
          top: 50%;
          left: -20rpx;
          transform: translateY(-50%);
          width: 4rpx;
          height: 26rpx;
          background: #FFBF00;
        }
      }
    }
  }
}
</style>
