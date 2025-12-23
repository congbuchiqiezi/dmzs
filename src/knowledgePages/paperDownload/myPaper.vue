<template>
  <view class="my-paper">
    <view v-if="isHFSParent && adsList.length" class="header">
      <u-swiper height="160rpx" :list="adsList" key-name="picUrl" indicator indicator-mode="dot" @click="clickSwiper" />
    </view>
    <view class="tabs">
      <Tabs :list="subjects" @change="subjectClick" />
    </view>
    <view class="paper-list">
      <template v-if="paperList.length">
        <view v-for="(item, index) in paperList" :key="index" @click="jumpDetail(item)">
          <PaperItem :paper="item">
            <template #year>
              {{ item.year }}年
            </template>
            <template #desc>
              <view class="paper-list__item">
                {{ $u.timeFormat(item.time, 'yyyy-mm-dd hh:MM:ss') }}购买
              </view>
            </template>
          </PaperItem>
        </view>
      </template>
      <Empty v-else margin-top="260rpx" />
    </view>
  </view>
</template>

<script>
import tabs from '../../components/tabs.vue'
import paperItem from '../components/paperItem.vue'
import empty from '../../components/empty.vue'
import { isHFSParent, nativeBridge } from '@/uni_modules/hfs-fe-uni-plugins'

export default {
  components: { Tabs: tabs, PaperItem: paperItem, Empty: empty },
  data() {
    return {
      adsList: [],
      paperData: {},
      subjects: [],
      subject: '',
    }
  },
  computed: {
    paperList() {
      return this.paperData[this.subject] || []
    },
    userInfo() {
      return uni.getStorageSync('userInfo') || getApp().globalData.userInfo || {}
    },
    studentInfo() {
      return this.userInfo.linkedStudent || {}
    },
    isHFSParent() {
      return isHFSParent()
    },
  },
  onLoad() {
    // this.isHFSParent && this.getAdvert()
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on('myPaper', (data) => {
      this.subjects = data.subjects
      this.subject = data.subjects[0].subject
      this.getPaperList()
    })
  },
  methods: {
    // 获取智能营销广告
    getAdvert() {
      const { grade, schoolId: schoolid } = this.studentInfo
      const { userId: userid, userTag } = this.userInfo
      const url = `${feConfig.api.znyx}/api/ads/user/plan/list-v2`
      const params = {
        grade,
        project_id: feConfig.parentProId,
        schoolid,
        slot_id: feConfig.myPaperSlotId,
        user_tag: userTag,
        userid,
      }
      uni.$http.get(url, params).then((res) => {
        this.adsList = res.data
      })
    },
    clickSwiper(index) {
      const data = this.adsList[index]
      if (!data)
        return null
      nativeBridge.callHandler('adJump', JSON.stringify(data))
    },
    subjectClick({ subject }) {
      if (this.subject === subject)
        return
      this.subject = subject
    },
    async getPaperList() {
      const res = await uni.$http.get('/tiku_api_proxy/v1/exampapers/download/record')
      const data = (res.data || []).sort((a, b) => new Date(b.time) - new Date(a.time))
      this.paperData = data.reduce((total, cur) => {
        const { subject } = cur
        if (!total[subject]) {
          total[subject] = []
        }
        total[subject].push(cur)
        return total
      }, {})
    },
    jumpDetail(item) {
      return uni.navigateTo({
        url: `/knowledgePages/paperDetail/detail?id=${item.id}&name=${item.name}&buyed=1`,
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.my-paper {
  min-height: 100vh;
  background: #f6f6f6;
  .header {
    padding: 20rpx;
  }
  .tabs {
    padding-left: 30rpx;
    background: #fff;
  }
  .paper-list {
    padding: 30rpx;
    &__item {
      font-size: 26rpx;
      color: #939393;
    }
  }
}
</style>
