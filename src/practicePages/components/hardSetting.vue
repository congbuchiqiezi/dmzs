<template>
  <view class="hard-setting">
    <view class="hard-list">
      <view v-for="(item, index) in hardModes" :key="index" class="hard-list__item" :class="{ active: practice.difficulty === +index }" @click="itemClick(+index)">
        {{ item }}
      </view>
    </view>
    <view class="hard-tips circle">
      {{ hardDesc[practice.difficulty] }}
    </view>
  </view>
</template>

<script>
import { PracticeMode } from '@/enums'

export default {
  props: {
    practice: {
      type: Object,
      required: true,
      default: () => ({}),
    },
  },
  emits: ['difficultyChange'],
  data() {
    return {
      hardDesc: {
        2: '适合知识点薄弱的同学选择，难度较简单',
        3: '适合基础不扎实的同学选择，难度中等',
        4: '适合成绩提升的同学选择，难度较难',
        5: '适合学习优秀的同学选择，难度加大',
      },
    }
  },
  computed: {
    hardModes() {
      return PracticeMode
    },
  },
  methods: {
    itemClick(difficulty) {
      this.$emit('difficultyChange', difficulty)
    },
  },
}
</script>

<style lang="scss" scoped>
.hard-setting {
  margin-bottom: 45rpx;
  .hard-list {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18rpx;
    &__item {
      width: calc((100% - 51rpx) / 4);
      height: 83rpx;
      background: #f6f6f6;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28rpx;
      color: #bababa;
      &.active {
        background: #E2FFF9;
        color: #00C196;
      }
    }
  }
  .hard-tips {
    font-size: 22rpx;
    color: #939393;
    &.circle::before {
      content: '';
      display: inline-flex;
      width: 14rpx;
      height: 14rpx;
      background: #fff6e1;
      border-radius: 50%;
      margin-right: 12rpx;
    }
  }
}
</style>
