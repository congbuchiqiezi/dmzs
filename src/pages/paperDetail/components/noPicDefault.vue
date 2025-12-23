<template>
  <view class="no-pic-default" :class="bgClass">
    <view class="content">
      <view class="content-top">
        <image class="tip" :src="curIcon.tip" :style="curIcon.tipStyle" mode="widthFix" />
      </view>
      <view v-if="curIcon.tip2 && hiddenConfig[curIcon.key] === 1" class="content-bottom">
        <image class="tip" :src="curIcon.tip2" :style="curIcon.tip2Style" mode="widthFix" />
      </view>
    </view>
    <slot />
  </view>
</template>

<script>
export default {
  props: {
    index: {
      type: Number,
      default: 0,
    },
    examBrief: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      icon: [
        {
          tip: require('../../../static/paper/icon_origin_paper_defalut.png'),
          tipStyle: { width: '550rpx', heigth: '536rpx' },
          key: 'paperPic',
        },
        {
          tip: require('../../../static/paper/icon_no_card_default.png'),
          tipStyle: { width: '460rpx', heigth: '240rpx', transform: 'translateX(-44rpx)' },
          tip2: require('../../../static/paper/icon_no_card_default2.png'),
          tip2Style: { width: '460rpx', heigth: '342rpx', transform: 'translateX(44rpx)' },
          key: 'answerPic',
        },
        {
          tip: require('../../../static/paper/icon_xtf_default.png'),
          tipStyle: { width: '460rpx', heigth: '240rpx', transform: 'translateX(-44rpx)' },
          tip2: require('../../../static/paper/icon_xtf_default2.png'),
          tip2Style: { width: '460rpx', heigth: '370rpx', transform: 'translateX(44rpx)' },
          key: 'questionScore',
        },
      ],
    }
  },
  computed: {
    curIcon() {
      return this.icon[this.index]
    },
    bgClass() {
      const arr = ['left', 'center', 'right']
      return `no-pic-default__${arr[this.index]}`
    },
    hiddenConfig() {
      // 数据功能配置项（不包含非会员配置）
      return this.examBrief.hiddenConfig || {}
    },
  },
  methods: {
    getRes(res) {
      return this.require(res)
    },
  },
}
</script>

<style lang="scss" scoped>
  .no-pic-default {
    display: flex;
    padding-bottom: 60rpx;
    align-items: center;
    flex-direction: column;
    justify-content: center;
    padding-top: 140rpx;
    border-radius: 24rpx;
    background: linear-gradient(180deg,#ffffff, rgba(255,255,255,0.00) 13%);
    .content {
      position: relative;
      margin-bottom: 40rpx;
      .tip {
        width: 446rpx;
      }
      &-top {
        position: relative;
      }
      &-bottom {
        position: relative;
        margin-top: 40rpx;
      }
      .rb {
        position: absolute;
        top: 100%;
        right: -120rpx;
        width: 174rpx;
        height: 154rpx;
      }
    }
    &__right {
      border-radius: 24rpx 0 0 0;
    }
    &__center {
      border-radius: 24rpx;
    }
    &__left {
      border-radius: 0 24rpx 0 0;
    }
   }
</style>
