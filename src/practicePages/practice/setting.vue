<template>
  <view class="setting">
    <view class="setting-content">
      <view class="tabs">
        <Tabs :list="books" :current="current" @change="subjectClick" />
      </view>
      <view class="setting-content__hard">
        <view class="hard-title">
          练习难度
        </view>
        <HardSetting :practice="practice" @difficulty-change="practice.difficulty = $event" />
        <view class="hard-title">
          题型题量
        </view>
        <QuestionSetting :practice="practice" @total-change="practice.total = $event" />
      </view>
      <view class="setting-content__btn" @click="submit">
        保存
      </view>
    </view>
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import hardSetting from '../components/hardSetting.vue'
import questionSetting from '../components/questionSetting.vue'

export default {
  components: { Tabs: tabs, HardSetting: hardSetting, QuestionSetting: questionSetting },
  data() {
    return {
      current: 0,
      books: [],
      practices: [],
    }
  },
  computed: {
    book() {
      return this.books[this.current] || {}
    },
    practice() {
      return this.practices.find(item => item.subject === this.book.subject)
    },
  },
  onLoad(options) {
    this.current = Math.max(+options.current || 0, 0)
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('setting', (data) => {
      const { books, practice } = data
      this.books = books
      this.practices = uni.$u.deepClone(practice)
    })
  },
  methods: {
    subjectClick(e) {
      if (this.current === e.index)
        return
      this.current = e.index
    },
    // 保存练习设置
    async submit() {
      try {
        const params = { book_profile: { practice: this.practices } }
        await uni.$http.post('/tiku_api_proxy/v1/books/profile', params)
        const eventChannel = this.getOpenerEventChannel()
        eventChannel.emit('practiceSetting', { practice: this.practices })
        uni.$u.toast('保存成功')
        uni.$u.sleep(1000).then(() => {
          uni.navigateBack()
        })
      }
      catch {
        uni.$u.toast('保存失败')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
  .setting {
    min-height: 100vh;
    &-content {
      .tabs {
        padding-left: 30rpx;
        border-bottom: 1rpx solid #E6E6E6;
      }
      &__hard {
        background: #ffffff;
        border-radius: 16rpx;
        box-shadow: 0rpx 2rpx 18rpx 2rpx #f0f1f4;
        margin: 38rpx 30rpx 90rpx;
        padding: 48rpx 30rpx 28rpx;
        .hard-title {
          position: relative;
          font-size: 30rpx;
          font-weight: 500;
          color: #333333;
          margin-bottom: 20rpx;
          &::before {
            content: '';
            position: absolute;
            left: -30rpx;
            top: 50%;
            transform: translateY(-50%);
            width: 6rpx;
            height: 26rpx;
            border-radius: 3rpx;
            background: #00C196;
          }
        }
      }
      &__btn {
        height: 62rpx;
        background: #00C196;
        border-radius: 30rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 30rpx;
        font-weight: 500;
        color: #ffffff;
        margin: 0 30rpx;
      }
    }
  }
</style>
