<template>
  <view class="paper-item">
    <view class="paper-item__icon">
      <image class="icon" src="../static/paper/item_icon.png" />
      <view class="content">
        <view class="content_grade">
          {{ paper.grade || grade }}
        </view>
        <view class="content_year">
          <slot name="year">
            {{ paper.to_year }}年
          </slot>
        </view>
      </view>
    </view>
    <view class="paper-item__info">
      <view class="name txt-cut">
        {{ paper.name }}
      </view>
      <slot name="desc" />
    </view>
  </view>
</template>

<script>
export default {
  props: {
    grade: {
      type: String,
      default: '',
    },
    paper: {
      type: Object,
      required: true,
      default: () => ({}),
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="scss" scoped>
.paper-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  background: #ffffff;
  border-radius: 20rpx;
  margin-bottom: 18rpx;
  &__icon {
    position: relative;
    width: 124rpx;
    height: 124rpx;
    border-radius: 8rpx;
    margin-right: 32rpx;
    flex-shrink: 0;
    .icon {
      width: 100%;
      height: 100%;
    }
    .content {
      position: absolute;
      left: 0;
      top: 0;
      color: #8b5b0d;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      &_grade {
        font-size: 30rpx;
        font-weight: 700;
      }
      &_year {
        font-size: 26rpx;
      }
    }
  }
  &__info {
    width: 100%;
    height: 124rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .name {
      color: #282423;
      line-height: 37rpx;
      font-size: 30rpx;
      font-weight: 500;
    }
  }
}
</style>
