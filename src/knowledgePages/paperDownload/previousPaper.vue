<template>
  <view class="previous-paper">
    <view class="paper-sticky">
      <view class="tabs">
        <Tabs :list="options.subjects" @change="subjectClick" />
      </view>
      <view class="dropdown">
        <zb-dropdown-menu ref="dropdown">
          <zb-dropdown-item v-model="year" name="year" :options="options.years" @change="changeYear" />
          <zb-dropdown-item v-model="scene" name="scene" :options="sceneList" @change="changeScene" />
        </zb-dropdown-menu>
      </view>
    </view>
    <view class="paper-list">
      <template v-if="paperData.list.length">
        <view v-for="(item, index) in paperData.list" :key="index" @click="jumpDetail(item)">
          <PaperItem :paper="item" :grade="options.grade">
            <template #year>
              {{ $u.timeFormat(item.utime, 'yyyy年') }}
            </template>
            <template #desc>
              <view class="paper-list__item">
                <view>{{ item.view_times || 0 }}人浏览过</view>
                <view class="download">
                  {{ item.download_times || 0 }}人下载
                </view>
              </view>
            </template>
          </PaperItem>
        </view>
      </template>
      <Empty v-else margin-top="260rpx" />
    </view>
    <view v-if="$refs.dropdown && $refs.dropdown.opened" class="paper-mask" @touchmove.stop.prevent />
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import paperItem from '../components/paperItem.vue'
import empty from '../../components/empty.vue'
import { isHFSApp, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { Tabs: tabs, PaperItem: paperItem, Empty: empty },
  data() {
    return {
      options: {},
      subject: '',
      year: '',
      scene: '',
      paperData: {
        page: 1,
        total: 0,
        list: [],
      },
      sceneList: [{ text: '全部学期', value: '' }, { text: '上学期', value: '上' }, { text: '下学期', value: '下' }],
    }
  },
  onLoad() {
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('previousPaper', (data) => {
      this.options = data
      this.subject = data.subjects[0].subject
      this.getPaperList()
    })
  },
  methods: {
    changeYear() {
      this.resetData()
    },
    changeScene() {
      this.resetData()
    },
    subjectClick({ subject }) {
      if (this.subject === subject)
        return
      this.subject = subject
      this.resetData()
    },
    async getPaperList() {
      const { total: paperTotal, page } = this.paperData
      const params = {
        subject: this.subject,
        grade: `${this.options.grade}${this.scene}`,
        year: this.year,
        limit: 10,
        offset: (page - 1) * 10,
      }
      if (paperTotal && page - 1 >= paperTotal / 10) {
        return uni.$u.toast('没有更多了')
      }
      uni.$http.get('/tiku_api_proxy/v1/aplus/papers', params).then((res) => {
        const { exampapers = [], total_num: total = 0 } = res.data
        this.paperData.list = this.paperData.list.concat(exampapers)
        this.paperData.total = total
      })
    },
    resetData() {
      this.paperData = {
        page: 1,
        total: 0,
        list: [],
      }
      this.getPaperList()
    },
    jumpDetail(item) {
      const { id: paperId, name: paperName, subject: subjectName } = item
      if (isHFSApp()) {
        return nativeBridge.callHandler('adJump', JSON.stringify({ mode: 2, target: 51, data: { paperId, paperName, subjectName } }))
      }
      return uni.navigateTo({ url: `/knowledgePages/paperDownload/previousList${uni.$u.queryParams({ paperId, paperName, subjectName })}` })
    },
  },
  onReachBottom() {
    this.paperData.page++
    this.getPaperList()
  },
}
</script>

<style lang="scss" scoped>
.previous-paper {
  min-height: 100vh;
  background: #f6f6f6;
  .paper-sticky {
    position: sticky;
    top: 0;
    left: 0;
    z-index: 10;
    background: #f6f6f6;
    .tabs {
      padding-left: 30rpx;
      background: #fff;
      margin-bottom: 1rpx;
    }
    ::v-deep .zb-dropdown-menu {
      .zb-dropdown-menu__bar {
        height: 76rpx;
        box-shadow: none;
        .zb-dropdown-menu__title {
          font-size: 30rpx;
          color: #282423;
          &--active {
            color: #00C196 !important;
          }
          &::after {
            right: -5rpx;
            border-width: 6rpx;
          }
        }
      }
      .zb-dropdown-item__content {
        padding: 20rpx 0;
      }
      .zb-cell {
        font-size: 26rpx;
        color: #282423;
        width: 216rpx;
        display: inline-flex;
        text-align: center;
        padding: 0;
        margin: 10rpx 20rpx;
        line-height: 1.5;
        &:nth-child(3n - 1) {
          margin: 0 10rpx;
        }
        &::after {
          display: none;
        }
        &__title {
          padding: 10rpx;
          border: 1rpx solid #eeeeee;
          border-radius: 40rpx;
        }
      }
      .active-cell__title {
        color: #ffffff !important;
        background: #00C196 !important;
        border-color: #00C196 !important;
      }
      .zb-cell__value {
        display: none;
      }
    }
    .dropdown {
      border-bottom: 1px solid #f6f6f6;
    }
  }
  .paper-list {
    padding: 30rpx;
    &__item {
      display: flex;
      align-items: center;
      font-size: 26rpx;
      color: #939393;
      .download {
        margin-left: 40rpx;
      }
    }
  }
  .paper-mask {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
  }
}
</style>
