<template>
  <view class="privacy">
    <view class="title">
      不让别人PK我
    </view>
    <view class="item">
      1、开启后，班级PK列表中将不会显示自己的名字，自己无法PK别人，别人也无法PK自己。
    </view>
    <view class="item">
      2、每项考试PK黑名单都需要单独设置，如果本考试你已主动PK过别人，该功能无法关闭。
    </view>
    <view class="item">
      3、学生端与家长端只要一方设置则两端生效。
    </view>
    <view class="picture-section">
      <image
        src="../../static/examArena/examPk/pk_img_show.png"
        class="picture"
      />
    </view>
    <view class="setting">
      <view class="left">
        <view class="switch">
          设置开关
        </view>
        <view class="tip">
          未使用过PK，可以开启
        </view>
      </view>
      <view class="right">
        <u-switch
          v-model="flag"
          async-change
          active-color="#5ac725"
          inactive-color="#e6e6e6"
          @change="change"
        />
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      options: {},
      flag: false,
    }
  },
  async onLoad(options) {
    this.options = options
    this.getSwitchData()
  },
  methods: {
    /* 获取pk开关状态 */
    async getSwitchData() {
      const res = await uni.$http.get(`/v2/exam/${this.options.examId}/comparison/switch`, {}, { custom: { loading: false, error: false } })
      this.flag = res.data.status !== 1
    },
    async change(e) {
      try {
        await uni.$http.put(`/v2/exam/${this.options.examId}/comparison/switch`, { status: e ? '2' : '1' })
        this.flag = e
        const eventChannel = this.getOpenerEventChannel()
        eventChannel.emit('updateSwitch')
      }
      // eslint-disable-next-line unused-imports/no-unused-vars
      catch (error) {
        this.flag = !e
      }
    },
  },
}
</script>

  <style lang="scss" scoped>
.privacy {
  min-height: 100vh;
  background-color: #ffffff;
  padding: 0rpx 80rpx;
  .title {
    width: 100%;
    text-align: center;
    font-size: 44rpx;
    color: #333;
    margin: 40rpx 0rpx;
    font-weight: 400;
  }
  .item {
    color: #333;
    font-size: 28rpx;
    margin: 20rpx 0;
  }
  .picture-section {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 1rpx solid #e6e6e6;
    .picture {
      width: 315rpx;
      height: 520rpx;
    }
  }
  .setting {
    display: flex;
    justify-content: space-between;
    height: 160rpx;
    width: 100%;
    align-items: center;
    border-bottom: 1rpx solid #e6e6e6;
    .left {
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      height: 100%;
      .switch {
        font-size: 32rpx;
        color: #333;
        font-weight: 400;
      }
      .tip {
        font-size: 32rpx;
        color: #999999;
      }
    }
  }
}
</style>
