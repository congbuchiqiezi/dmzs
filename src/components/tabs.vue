<template>
  <view>
    <u-tabs :list="list" :key-name="keyName" :current="current" :line-color="tabsStyle.lineColor" :inactive-style="{ ...tabsStyle.inactiveStyle, ...customInactiveStyle }" :active-style="tabsStyle.activeStyle" :item-style="tabsStyle.itemStyle" @change="change" />
  </view>
</template>

<script>
export default {
  props: {
    list: {
      type: Array,
      default: () => ([]),
    },
    keyName: {
      type: String,
      default: 'subject',
    },
    current: {
      type: [Number, String],
      default: 0,
    },
    customInactiveStyle: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: ['change'],
  data() {
    return {
      tabsStyle: {
        lineColor: '#00C196',
        inactiveStyle: {
          color: '#333333',
          fontSize: '30rpx',
        },
        activeStyle: {
          color: '#00C196',
          fontSize: '30rpx',
          fontWeight: '500',
        },
        itemStyle: {
          height: '96rpx',
          padding: '0 26rpx',
        },
      },
    }
  },
  methods: {
    change(e) {
      this.$emit('change', e)
    },
  },
}
</script>
