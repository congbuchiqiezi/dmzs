<template>
  <view class="edit">
    <view class="edit-area" @click="regionClick">
      {{ regionStr || '选择地区' }}<u-icon name="arrow-down" color="#424242" size="28rpx" :custom-style="{ marginLeft: '10rpx' }" />
    </view>
    <view class="edit-title">
      选择学生所在年级
    </view>
    <view class="edit-list">
      <view v-for="(item, index) in enumInfo.grades" :key="index" class="edit-list__item">
        <view class="edit-list__title">
          {{ item.name }}
        </view>
        <view class="edit-list__content">
          <view v-for="(it, ix) in item.grades" :key="ix" class="content-item" :class="{ active: period === item.name && grade === it }" @click="gradeClick(it, item.name)">
            {{ it }}
          </view>
        </view>
      </view>
    </view>
    <view id="version" class="edit-title">
      选择版本教材
    </view>
    <view class="edit-list">
      <view class="edit-list__item">
        <view class="edit-list__content">
          <view v-for="(item, index) in subjects" :key="index" class="subject-item" :class="{ active: subject === item.name }" @click="subjectClick(item)">
            {{ item.name }}
          </view>
        </view>
      </view>
      <view class="edit-list__item">
        <view class="edit-list__title">
          选择版本
        </view>
        <view class="edit-list__content">
          <view v-for="(item, index) in versions" :key="index" class="content-item" :class="{ active: bookItem.press_version === item.name }" @click="versionClick(item)">
            {{ item.name }}
          </view>
        </view>
      </view>
      <view class="edit-list__item">
        <view class="edit-list__title">
          选择教材
        </view>
        <view class="edit-list__content">
          <view v-for="(item, index) in textBooks" :key="index" class="content-item" :class="{ active: bookItem.grade === item.name }" @click="textBookClick(item)">
            {{ item.name }}
          </view>
        </view>
      </view>
    </view>
    <view class="edit-fixed">
      <view class="edit-fixed__btn" @click="savePersonalSetting">
        保存
      </view>
    </view>
  </view>
</template>

<script>
import { isHFSApp, isMiniProgram, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  data() {
    return {
      options: {},
      enumInfo: {},
      regionStr: '',
      grade: '',
      period: '',
      books: [],
      subject: '',
    }
  },
  computed: {
    subjects() {
      const { book = {} } = this.enumInfo
      const bookItem = (book.children || []).find(v => v.name === this.period) || {}
      return bookItem.children || []
    },
    optionsSubject() {
      const subject = this.subjects.find(v => v.name === this.options.subject) || {}
      return subject.name || ''
    },
    bookItem() {
      return this.books.find(v => v.subject === this.subject) || {}
    },
    versions() {
      const subject = this.subjects.find(v => v.name === this.subject) || {}
      return subject.children || []
    },
    textBooks() {
      const { press_version: version } = this.bookItem
      const versionItem = this.versions.find(v => v.name === version) || {}
      return versionItem.children || []
    },
  },
  async onLoad(options) {
    this.options = options
    await this.getEnum()
    await this.getPersonalSetting()
    options.subject && uni.pageScrollTo({ selector: '#version' })
  },
  methods: {
    // 获取教材和年级枚举
    async getEnum() {
      const res = await uni.$http.get('/kb_api/v2/books')
      this.enumInfo = res.data
    },
    // 获取个人设置（区域年级教材）
    async getPersonalSetting() {
      try {
        const res = await uni.$http.get('/tiku_api_proxy/v1/books/profile', { custom: { error: false } })
        const { book_profile: profile = {}, region = {} } = res.data
        const { province = '', city = '' } = region
        const { grade = '', period = '', books = [] } = profile
        this.regionStr = `${province}${city}`
        const book = books[0] || {}
        this.grade = grade
        this.period = period
        this.books = books
        this.subject = this.optionsSubject || book.subject || ''
        !this.grade && this.setDefaultGrade()
        !this.subject && this.setDefaultBook()
      }
      catch (err) {
        if (err.code === 4122) {
          this.setDefaultGrade()
          this.setDefaultBook()
          return
        }
        return uni.$u.toast(err.msg || '获取个人设置失败')
      }
    },
    // 保存个人设置
    async savePersonalSetting() {
      const { grade, period, books } = this
      const params = {
        book_profile: { grade, period, books },
      }
      await uni.$http.post('/tiku_api_proxy/v1/books/profile', params)
      const eventChannel = this.getOpenerEventChannel()
      eventChannel.emit('profileChange', { profile: params.book_profile })
      if (isMiniProgram()) {
        jWeixin.miniProgram.postMessage({ data: { action: 'profileChange', data: { profile: params.book_profile } } })
        return this.options.back ? uni.navigateBack() : jWeixin.miniProgram.navigateBack()
      }
      if (isHFSApp() && !this.options.back) {
        return nativeBridge.callHandler('goBack', 'goBack')
      }
      return uni.navigateBack()
    },
    regionChange(data) {
      this.regionStr = data.regionStr
    },
    // 设置默认年级
    setDefaultGrade() {
      const { grades = [] } = this.enumInfo
      const gradeItem = grades[0] || {}
      this.grade = gradeItem.grades[0]
      this.period = gradeItem.name
    },
    // 设置默认教材
    setDefaultBook() {
      this.subject = this.subjects[0].name || ''
      this.books = this.subjects.map((subject) => {
        const versions = subject.children[0] || {}
        const textBooks = versions.children[0] || {}
        return {
          [subject.key]: subject.name,
          [versions.key]: versions.name,
          [textBooks.key]: textBooks.name,
          id: textBooks.id,
          type: 'book',
          period: this.period,
        }
      })
    },
    regionClick() {
      return uni.navigateTo({
        url: '/pages/edit/editArea?back=true',
        events: {
          regionChange: this.regionChange,
        },
      })
    },
    gradeClick(grade, period) {
      this.grade = grade
      this.period = period
      this.setDefaultBook()
    },
    subjectClick(item) {
      this.subject = item.name
    },
    versionClick(item) {
      const index = this.books.findIndex(v => v.id === this.bookItem.id)
      index > -1 && this.books.splice(index, 1, { ...this.bookItem, [item.key]: item.name })
      const gradeIndex = item.children.findIndex(v => v.name === this.bookItem.grade)
      gradeIndex < 0 && this.textBookClick(item.children[0])
    },
    textBookClick(item) {
      const index = this.books.findIndex(v => v.id === this.bookItem.id)
      index > -1 && this.books.splice(index, 1, { ...this.bookItem, [item.key]: item.name, id: item.id })
    },
  },
}
</script>

<style lang="scss" scoped>
.edit {
  min-height: 100vh;
  padding: 40rpx 30rpx 138rpx;
  &-area {
    font-size: 28rpx;
    color: #424242;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }
  &-title {
    font-size: 32rpx;
    font-weight: 500;
    color: #282423;
    border-bottom: 1rpx solid #e6e6e6;
    margin-bottom: 30rpx;
    padding-bottom: 16rpx;
  }
  &-list {
    margin-bottom: 15rpx;
    &__item {
      padding-bottom: 22rpx;
    }
    &__title {
      font-size: 30rpx;
      font-weight: 500;
      color: #282423;
      margin-bottom: 30rpx;
    }
    &__content {
      display: flex;
      flex-wrap: wrap;
      margin-left: -16rpx;
      .content-item {
        font-size: 28rpx;
        color: #939393;
        border: 1rpx solid #979797;
        border-radius: 40rpx;
        padding: 8rpx 30rpx;
        margin: 0 0 28rpx 16rpx;
        &.active {
          color: #fff;
          background: #00C196;
          border-color: #00C196;
        }
      }
      .subject-item {
        font-size: 30rpx;
        color: #939393;
        padding: 0 30rpx 10rpx;
        margin: 0 0 33rpx 16rpx;
        &.active {
          position: relative;
          color: #333333;
          font-weight: 500;
          &::after {
            content: '';
            position: absolute;
            left: 50%;
            bottom: 0;
            transform: translateX(-50%);
            width: calc(100% - 60rpx);
            height: 5rpx;
            background: #00C196;
            border-radius: 5rpx;
          }
        }
      }
    }
  }
  &-fixed {
    position: fixed;
    bottom: 0;
    left: 0;
    background: #fbfbfb;
    padding: 38rpx 30rpx;
    width: 100%;
    &__btn {
      width: 100%;
      height: 62rpx;
      background: #00C196;
      border-radius: 30rpx;
      color: #fff;
      font-size: 30rpx;
      font-weight: 500;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
</style>
