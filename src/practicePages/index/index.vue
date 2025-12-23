<template>
  <view class="practice">
    <view class="tabs">
      <Tabs :list="subjects" :current="current" @change="subjectClick" />
    </view>
    <view class="practice-content">
      <template v-if="current === 0">
        <view class="practice-content__setting">
          <view class="content setting" @click="jumpSetting">
            <image class="icon" src="../static/icon_setting.png" />
            <view class="title green">
              练习设置
            </view>
            <u-icon name="arrow-right" size="30rpx" color="#00C196" />
          </view>
          <view class="content record" @click="jumpRecord">
            <image class="icon" src="../static/icon_record.png" />
            <view class="title blue">
              练习记录
            </view>
            <u-icon name="arrow-right" size="30rpx" color="#2498FF" />
          </view>
        </view>
        <view class="practice-content__sync">
          <view class="sync-title">
            <view>教材同步练习</view>
          </view>
          <view class="sync-list">
            <template v-for="(item, index) in bookChapter">
              <view
                v-if="item.chapters[item._chapterIndex] && item.chapters[item._chapterIndex].nodes.length"
                :key="index" class="sync-list__item"
              >
                <view class="title" @click="moreClick(item.subject)">
                  <view class="name one-txt-cut">
                    <image class="icon" src="../static/icon_title.png" />
                    {{ item.subject }}{{ item.chapters[item._chapterIndex].name }}
                  </view>
                  <view class="more">
                    <view class="text">
                      查看更多
                    </view>
                    <u-icon name="arrow-right" size="24rpx" color="#939393" />
                  </view>
                </view>
                <view
                  v-for="(node, ix) in item.chapters[item._chapterIndex].nodes.slice(0, 2)" :key="ix" class="column"
                  @click="jumpPractice(item.subject, item.chapters[item._chapterIndex], node)"
                >
                  <view class="name one-txt-cut">
                    {{ node.name }}
                  </view>
                  <view class="button">
                    去练习
                  </view>
                </view>
              </view>
            </template>
          </view>
        </view>
      </template>
      <template v-else>
        <view class="practice-content__kb">
          <view class="kb-version" @click="changeVersion(true)">
            当前版本：{{ book.press_version }}
            <image class="icon" src="../../questionPages/static/downMore.png" />
          </view>
        </view>
        <view class="practice-content__chapter">
          <view class="chapter-hard" @click="jumpSetting">
            练习难度：
            <view class="chapter-hard__data">
              {{ practiceMode[practice.difficulty] }}
            </view>
            练习题量：
            <view class="chapter-hard__data">
              {{ practice.total }}
            </view>
            <view class="chapter-hard__edit">
              <image class="icon" src="../static/edit.png" />
              编辑
            </view>
          </view>
          <scroll-view
            class="chapter-scroll" scroll-x="true" :scroll-into-view="`chapter${chapterIndex}`"
            scroll-with-animation
          >
            <view
              v-for="(item, index) in chaptersName" :id="`chapter${index}`" :key="index"
              class="chapter-scroll__item" :class="{ active: chapterIndex === index }" @click="chapterClick(index)"
            >
              {{ item }}
            </view>
          </scroll-view>
          <view
            v-if="chapters[chapterIndex] && chapters[chapterIndex].nodes && chapters[chapterIndex].nodes.length"
            class="chapter-list"
          >
            <view
              v-for="(item, index) in chapters[chapterIndex].nodes" :key="index" class="chapter-list__item"
              @click="jumpPractice(book.subject, chapters[chapterIndex], item)"
            >
              <view class="name one-txt-cut">
                {{ item.name }}
              </view>
              <view class="button">
                去练习
              </view>
            </view>
          </view>
          <Empty v-else margin-top="260rpx" />
        </view>
      </template>
    </view>
    <view class="practice-bg" />
    <GrowthTask :task-id="taskId" :show="taskShow" :msg="taskMsg" btn-txt="去练习" @todo="todo" />
    <u-popup :show="popup.show" :mode="popup.mode" :round="popup.round">
      <view class="practice-popup">
        <template v-if="popup.step === 0">
          <view class="practice-popup__title">
            设置练习难度
          </view>
          <view class="practice-popup__content">
            <HardSetting :practice="popup.practice" @difficulty-change="popup.practice.difficulty = $event" />
          </view>
          <view class="practice-popup__button">
            <view class="submit btn" @click="popup.step++">
              下一步
            </view>
          </view>
        </template>
        <template v-if="popup.step === 1">
          <view class="practice-popup__title">
            设置题型题量
          </view>
          <view class="practice-popup__content">
            <QuestionSetting :practice="popup.practice" @total-change="popup.practice.total = $event" />
          </view>
          <view class="practice-popup__button">
            <view class="cancel btn" @click="popup.step--">
              上一步
            </view>
            <view class="submit btn" @click="submitSetting">
              保存
            </view>
          </view>
        </template>
      </view>
    </u-popup>
  </view>
</template>

<script>
import empty from '../../components/empty.vue'
import tabs from '../../components/tabs.vue'
import growthTask from '../../components/growthTask.vue'
import hardSetting from '../components/hardSetting.vue'
import questionSetting from '../components/questionSetting.vue'
import { nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'
import { PracticeMode } from '@/enums'

export default {
  components: { Empty: empty, Tabs: tabs, HardSetting: hardSetting, QuestionSetting: questionSetting, GrowthTask: growthTask },
  data() {
    return {
      taskId: 9,
      taskShow: false,
      taskMsg: '',
      current: 0,
      book: {},
      profile: {},
      bookChapter: [],
      chapterIndex: 0,
      popup: {
        show: false,
        round: 20,
        mode: 'center',
        step: 0,
        practice: {
          difficulty: 2,
          total: 5,
        },
      },
    }
  },
  onShow() {
    nativeBridge.callHandler('taskStatus', JSON.stringify({ taskId: this.taskId }), (res) => {
      if (Number.parseInt(res) !== 1) {
        this.taskShow = false
      }
      else {
        uni.$http.get('/v3/grow/task-status', { taskId: this.taskId }).then((res) => {
          const { code = 0, data = {} } = res || {}
          this.taskMsg = data.message || ''
          this.taskShow = this.taskMsg.length > 0
          code === 0 && !this.taskShow && nativeBridge.callHandler('taskStatus', JSON.stringify({ taskId: this.taskId, show: 0 }))
        }).catch(() => {
          this.taskShow = false
        })
      }
    })
  },
  computed: {
    subjects() {
      const { books = [] } = this.profile
      return [{ subject: '试炼场' }, ...books]
    },
    practice() {
      const { practice = [] } = this.profile
      const { subject } = this.book
      return practice.find(item => item.subject === subject) || {}
    },
    practiceMode() {
      return PracticeMode
    },
    currentChapter() {
      return this.bookChapter.find(item => item.subject === this.book.subject) || {}
    },
    chapters() {
      return this.currentChapter.chapters || []
    },
    chaptersName() {
      return this.chapters.map(item => item.name)
    },
  },
  async onLoad() {
    await this.getPracticeSetting()
    const { practice = [] } = this.profile
    !practice.length && (this.popup.show = true)
    practice.length && await this.getChapterList()
  },
  methods: {
    todo() {
      uni.showToast({ title: '请选择对应章节去练习', icon: 'none' })
    },
    subjectClick(e) {
      if (this.current === e.index)
        return
      this.current = e.index
      this.book = e
      this.chapterIndex = this.currentChapter._chapterIndex
    },
    changeVersion(subject) {
      return uni.navigateTo({
        url: `/pages/edit/editInfo${subject ? `?subject=${this.book.subject}&back=true` : '?back=true'}`,
        events: {
          profileChange: this.profileChange,
        },
      })
    },
    async profileChange() {
      await this.getPracticeSetting()
      this.book = this.subjects[this.current]
      await this.getChapterList()
    },
    jumpSetting() {
      return uni.navigateTo({
        url: `/practicePages/practice/setting?current=${this.current - 1}`,
        events: {
          practiceSetting: (data) => {
            this.profile.practice = uni.$u.deepClone(data.practice)
          },
        },
        success: (res) => {
          const { books, practice } = this.profile
          res.eventChannel.emit('setting', { books, practice })
        },
      })
    },
    jumpRecord() {
      return uni.navigateTo({
        url: `/practicePages/practice/record?current=${this.current - 1}`,
        success: (res) => {
          const { books } = this.profile
          res.eventChannel.emit('record', { books })
        },
      })
    },
    moreClick(subject) {
      const index = this.subjects.findIndex(item => item.subject === subject)
      if (index < 0)
        return
      this.current = index
      this.book = this.subjects[index]
      this.chapterIndex = this.currentChapter._chapterIndex
    },
    chapterClick(index) {
      this.chapterIndex = index
    },
    async submitSetting() {
      this.popup = Object.assign({}, this.popup, { show: false, step: 0 })
      const { books = [] } = this.profile
      this.profile.practice = books.map((item) => {
        return { ...this.popup.practice, subject: item.subject }
      })
      try {
        const params = { book_profile: { practice: this.profile.practice } }
        await uni.$http.post('/tiku_api_proxy/v1/books/profile', params)
        await this.getChapterList()
      }
      catch {
        uni.$u.toast('保存失败')
      }
    },
    async jumpPractice(subject, chapters, node) {
      const { id: chapterId, name: chapterName } = chapters
      const { id: nodeId, name: nodeName, knowledges } = node
      const params = {
        subject,
        chapterId,
        chapterName,
        nodeId,
        nodeName,
        knowledgeIds: knowledges.map(item => item.id).join(','),
      }
      await this.startPractice(params, node)
    },
    // 获取练习设置
    async getPracticeSetting() {
      try {
        const res = await uni.$http.get('/tiku_api_proxy/v1/books/profile')
        const { book_profile = {} } = res.data
        this.profile = book_profile
        getApp().globalData.grade = book_profile.grade
      }
      catch (err) {
        if (err.code === 4122) {
          return this.changeVersion()
        }
        return uni.$u.toast(err.msg || '获取个人设置失败')
      }
    },
    // 获取章节列表
    async getChapterList() {
      const res = await uni.$http.get('/v3/practice/book-chapter')
      this.bookChapter = (res.data || []).map((item) => {
        let index = -1
        for (let i = item.chapters.length - 1; i >= 0; i--) {
          if (item.chapters[i].nodes.find(node => node.practiceId)) {
            index = i
            break
          }
        }
        return {
          ...item,
          _chapterIndex: Math.max(index, 0),
        }
      })
    },
    // 开始练习
    async startPractice(params, node) {
      try {
        const res = await uni.$http.post('/v3/practice', params)
        const { id } = res.data
        this.$set(node, 'practiceId', id)
        return uni.navigateTo({
          url: `/practicePages/practice/index?id=${res.data.id}`,
        })
      }
      catch (err) {
        return uni.$u.toast(err.msg || '练习创建失败')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.practice {
  min-height: 100vh;
  background: #F6F6F6;
  position: relative;

  .tabs {
    padding-left: 30rpx;
    background: #ffffff;
  }

  &-content {
    z-index: 1;

    &__setting {

      padding: 0 30rpx;
      position: relative;
      height: 132rpx;
      background: #ffffff;
      display: flex;
      justify-content: space-between;
      align-items: center;

      .content {
        display: flex;
        align-items: center;
        font-size: 30rpx;
        color: #282423;
        padding: 20rpx;
        z-index: 1;

        &.setting {
          width: 338rpx;
          height: 84rpx;
          background: #effffb;
          border: 2rpx solid #cff1ea;
          border-radius: 24rpx;
          margin-right: 18rpx;
        }

        &.record {
          width: 338rpx;
          height: 84rpx;
          background: #eef7ff;
          border: 2rpx solid #d4eafd;
          border-radius: 24rpx;
        }

        .icon {
          width: 36rpx;
          height: 36rpx;
        }

        .title {
          font-size: 30rpx;
          font-weight: 500;
          line-height: 42rpx;
          margin-left: 16rpx;
          flex: 1;

          &.green {
            color: #00c196;
          }

          &.blue {
            color: #2498ff;
          }
        }
      }

      .bg {
        width: 100%;
      }
    }

    &__sync {
      padding: 28rpx 28rpx 24rpx;

      .sync-title {
        font-size: 32rpx;
        font-weight: 500;
        color: #282423;
        margin-bottom: 30rpx;
        margin-left: 18rpx;
        display: flex;
        position: relative;
        align-items: center;

        &::before {
          content: '';
          position: absolute;
          top: 50%;
          left: -20rpx;
          transform: translateY(-50%);
          width: 8rpx;
          height: 32rpx;
          background: #00c196;
          border-radius: 4rpx;
        }

        &__record {
          font-size: 30rpx;
          color: #939393;
        }
      }

      .sync-list {
        &__item {
          background: #ffffff;
          border-radius: 24rpx;
          padding: 24rpx 20rpx 20rpx 24rpx;
          margin-bottom: 24rpx;
        }

        .title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 28rpx;
          border-bottom: 1rpx solid #eeeeee;

          .name {
            font-size: 28rpx;
            font-weight: 500;
            display: flex;
            align-items: center;
            color: #282423;

            .icon {
              width: 34rpx;
              height: 22rpx;
              padding-right: 10rpx;
            }
          }

          .more {
            font-size: 26rpx;
            color: #939393;
            display: flex;
            align-items: center;
            flex-shrink: 0;

            .text {
              margin-right: 8rpx;
            }
          }
        }

        .column {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 28rpx;

          &:last-child {
            margin-bottom: 0;
          }

          .name {
            font-size: 28rpx;
            color: #333333;
          }

          .button {
            width: 132rpx;
            height: 44rpx;
            border-radius: 28rpx;
            background: #00C196;
            font-size: 26rpx;
            color: #FFFFFF;
            font-weight: 500;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
        }
      }
    }

    &__kb {
      background: #ffffff;
      padding: 22rpx 28rpx;

      .kb-version {
        font-size: 28rpx;
        color: #939393;
        display: flex;
        align-items: center;

        .icon {
          width: 16rpx;
          height: 16rpx;
          margin-left: 10rpx;
        }
      }
    }

    &__chapter {
      padding: 32rpx 28rpx;

      .chapter-hard {
        font-size: 28rpx;
        color: #939393;
        margin-bottom: 23rpx;
        display: flex;
        align-items: center;

        &__data {
          color: #333333;
          padding-right: 32rpx;
        }

        &__edit {
          display: flex;
          align-items: center;
          margin-left: auto;

          .icon {
            padding-right: 10rpx;
            width: 23rpx;
            height: 23rpx;
          }
        }
      }

      .chapter-scroll {
        width: 100%;
        white-space: nowrap;
        margin-bottom: 30rpx;

        &__item {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #e6e6e6;
          font-size: 26rpx;
          color: #bababa;
          padding: 8rpx 30rpx;
          margin-right: 20rpx;
          border-radius: 27rpx;

          &.active {
            background: #EEFFFB;
            border: 2rpx solid #d7f2ec;
            color: #00C196;
          }
        }
      }

      .chapter-list {
        &__item {
          background: #ffffff;
          border-radius: 24rpx;
          padding: 34rpx 20rpx 32rpx 24rpx;
          margin-bottom: 24rpx;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .name {
          font-size: 26rpx;
          color: #333333;
          margin-right: 10rpx;
        }

        .button {
          width: 132rpx;
          height: 44rpx;
          border-radius: 28rpx;
          background: #00C196;
          font-size: 26rpx;
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
      }
    }
  }

  &-popup {
    width: 650rpx;
    padding: 36rpx 24rpx 42rpx;

    &__title {
      font-size: 34rpx;
      font-weight: 500;
      color: #333333;
      margin-bottom: 50rpx;
      text-align: center;
    }

    &__content {
      margin-bottom: 69rpx;
    }

    &__button {
      display: flex;
      justify-content: space-between;
      padding: 0 25rpx;

      .btn {
        flex: 1;
        height: 72rpx;
        font-size: 32rpx;
        font-weight: 500;
        border-radius: 41rpx;
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .cancel {
        color: #00C196;
        background: #E2FFF9;
        margin-right: 40rpx;
      }

      .submit {
        color: #fff6e1;
        background: #00C196;
      }
    }
  }
}
</style>
