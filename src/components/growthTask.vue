<template>
  <view v-if="show && !close" class="growth">
    <view class="growth-icon">
      <u-icon class="close" name="close" color="#333" size="28rpx" bold @click="closeTask" />
    </view>
    <view class="growth-task" @click.stop="todo">
      <view class="growth-task-msg one-txt-cut">
        <view class="one-txt-cut">
          {{ msg }}
        </view>
      </view>
      <view class="growth-task-btn">
        {{ btnTxt }}
      </view>
    </view>
  </view>
</template>

<script>
import { nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  props: {
    msg: {
      type: String,
      default: '',
    },
    btnTxt: {
      type: String,
      default: '去完成',
    },
    taskId: {
      type: Number,
      default: 0,
    },
    show: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['todo'],
  data() {
    return {
      close: false,
    }
  },
  methods: {
    todo() {
      this.$emit('todo')
    },
    closeTask() {
      this.close = true
      // #ifdef H5
      nativeBridge.callHandler('taskStatus', JSON.stringify({ taskId: this.taskId, show: 0 }))
      // #endif
    },
  },
}
</script>

<style lang="scss" scoped>
.growth {
    width: 100%;
    position: fixed;
    left: 0;
    bottom: 0;
    height: 110rpx;
    &-icon {
        display: flex;
        margin: 0 28rpx;
        justify-content: flex-end;
    }
    .growth-task {
        height: 68rpx;
        margin: 0 28rpx;
        background: rgba(0,0,0,0.50);
        border-radius: 36rpx;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 14rpx 0 28rpx;
        &-msg {
            display: flex;
            align-items: center;
            font-size: 26rpx;
            text-align: left;
            color: white;
        }
        &-btn {
            width: 106rpx;
            height: 40rpx;
            background: #ffba1d;
            border-radius: 22rpx;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22rpx;
            color: white;
        }
}
}
</style>
