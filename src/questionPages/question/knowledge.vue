<template>
  <view class="knowledge">
    <view class="tabs">
      <Tabs :list="allSubjects" :current="current" @change="subjectClick" />
    </view>
    <view v-if="knowledges.length" class="content">
      <view class="content-title">
        掌握易错知识点，成绩稳固提升
      </view>
      <view v-if="knowledges.length" class="content-sub">
        {{ `共计：${knowledges.length}个知识点` }}<span class="text">分值：{{ totalScore }}</span>
      </view>
      <ITable class="content-table" :columns="columns" :data="knowledges" />
    </view>
    <Empty v-else margin-top="260rpx" />
  </view>
</template>

<script>
import iTable from '../../components/i-table.vue'
import Tabs from '../../components/tabs.vue'
import empty from '../../components/empty.vue'

export default {
  components: { Tabs, ITable: iTable, Empty: empty },
  data() {
    return {
      allSubjects: getApp().globalData.allSubjects,
      current: 0,
      list: [], // 薄弱知识点总数据
      columns: [
        { name: '知识点', key: 'name' },
        { name: '考试概率', key: 'chance' },
        { name: '高/中考分值', key: 'score' },
        { name: '错题数量', key: 'cuoti' },
      ],
      options: {},
    }
  },
  onLoad(options) {
    const { subject } = options
    this.options = options
    subject && (this.current = this.allSubjects.findIndex(item => item.subject === subject))
    subject && this.getKnowledge(subject)
  },
  computed: {
    totalScore() {
      return this.list.reduce((total, item) => {
        return total + Number(item.score)
      }, 0)
    },
    // 薄弱知识点表格数据
    knowledges() {
      return this.list.map((item) => {
        return {
          name: item.name,
          chance: item.chance || '-',
          score: item.score || '-',
          cuoti: item.cuoti,
        }
      })
    },
  },
  methods: {
    async getKnowledge(subject) {
      const { grade } = this.options
      const res = await uni.$http.get(`/v3/cuoti/knowledge?subject=${subject}&grade=${grade}`)
      this.list = res.data || []
    },
    subjectClick({ subject }) {
      this.getKnowledge(subject)
    },
  },
}
</script>

<style lang="scss" scoped>
.knowledge {
  .tabs {
    background-color: #fff;
    padding-left: 30rpx;
    border-bottom: 1rpx solid #e6e6e6;
  }
  .content {
    padding: 40rpx 30rpx 100rpx 30rpx;
    &-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #282423;
      margin-bottom: 12rpx;
    }
    &-sub {
      font-size: 28rpx;
      color: #282423;
      margin-bottom: 30rpx;
      .text {
        margin-left: 20rpx;
      }
    }
  }
}
</style>
