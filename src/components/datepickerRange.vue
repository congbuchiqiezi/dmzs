<template>
  <view v-if="showModalView" class="view-modal" :class="[modalAnimation ? 'ani_start' : 'ani_end']" @click.stop="close">
    <view class="date-view" :class="[modalAnimation ? 'ani-top' : 'ani-btm']" @click.stop="() => {}">
      <view class="head-view">
        <view class="cancel-view" @click.stop="dateCancelAction">
          <text>取消</text>
        </view>
        <view class="title-view">
          <text>请选择</text>
        </view>
        <view class="ok-view" @click.stop="dateOkAction">
          <text>确定</text>
        </view>
      </view>
      <view class="mid-view">
        <view class="btn-view" @click.stop="dateAction(0)">
          <view class="tt-view">
            <text :class="[dateIndex === 1 ? 'normal-text' : 'hili-text']">
              开始时间
            </text>
            <text :class="[dateIndex === 1 ? 'normal-text' : 'hili-text']" style="font-size: 32rpx;margin-top: 6rpx;">
              {{ dateFillter(passageStart) }}
            </text>
          </view>
        </view>
        <u-icon name="arrow-rightward" color="#ffba1d" size="28" />
        <view class="btn-view" :class="[dateIndex === 0 ? 'non-active' : 'active']" @click.stop="dateAction(1)">
          <view class="tt-view">
            <text :class="[dateIndex === 0 ? 'normal-text' : 'hili-text']">
              结束时间
            </text>
            <text :class="[dateIndex === 0 ? 'normal-text' : 'hili-text']" style="font-size: 32rpx;margin-top: 6rpx;">
              {{ dateFillter(passageEnd) }}
            </text>
          </view>
        </view>
      </view>
      <picker-view v-if="viewMode === 1" :indicator-style="indicatorStyle" :value="datevalue" @change="bindMutibleDateChange">
        <picker-view-column>
          <view v-for="(item, index) in years" :key="index" class="item">
            {{ item }}年
          </view>
        </picker-view-column>
        <picker-view-column>
          <view v-for="(item, index) in months" :key="index" class="item">
            {{ item }}月
          </view>
        </picker-view-column>
        <picker-view-column>
          <view v-for="(item, index) in days" :key="index" class="item">
            {{ item }}日
          </view>
        </picker-view-column>
      </picker-view>
      <picker-view v-else :indicator-style="indicatorStyle" :value="datevalue" @change="bindMutibleDateChange">
        <picker-view-column>
          <view v-for="(item, index) in hours" :key="index" class="item">
            {{ item }}点
          </view>
        </picker-view-column>
        <picker-view-column>
          <view v-for="(item, index) in times" :key="index" class="item">
            {{ item }}分
          </view>
        </picker-view-column>
      </picker-view>
    </view>
  </view>
</template>

<script>
export default {
  filters: {
    // dateFillter(val, that) {
    //   if (val != null && val !== undefined && val.length > 0) {
    //     if (that.viewMode === 1) {
    //       return that.dateFormat(val, 'yyyy-MM-dd')
    //     }
    //     else {
    //       return that.dateFormat(val, 'hh:mm')
    //     }
    //   }
    //   else {
    //     return '请选择'
    //   }
    // },
  },
  props: {
    showMutibleDate: {
      type: Boolean,
      default: false,
    },
    startDate: {
      type: String,
      default: '',
    },
    endDate: {
      type: String,
      default: '',
    },
    startYear: {
      type: Number,
      default: 2014,
    },
    endYear: {
      type: Number,
      default: () => {
        return new Date().getFullYear()
      },
    },
    mode: {
      type: String,
      default: 'date',
    },
  },
  emits: ['onSelected', 'update:showMutibleDate'],
  data() {
    const date = new Date()
    const years = []
    const year = date.getFullYear()
    const months = []
    const month = date.getMonth() + 1
    const days = []
    const day = date.getDate()

    const hours = []
    const times = []
    const minYear = this.startYear
    const maxYear = this.endYear
    for (let i = minYear; i <= maxYear; i++) {
      years.push(i)
    }
    for (let i = 1; i <= 12; i++) {
      months.push(i)
    }
    for (let i = 1; i <= 31; i++) {
      days.push(i)
    }

    for (let i = 0; i < 24; i++) {
      const vl = i < 10 ? (`0${i}`) : i
      hours.push(vl)
    }

    for (let i = 0; i < 60; i++) {
      const vl = i < 10 ? (`0${i}`) : i
      times.push(vl)
    }
    let dateProp = []
    if (this.viewMode === 1) {
      dateProp = [year - this.startYear, month - 1, day - 1]
    }
    else {
      dateProp = [Number.parseInt(this.dateFormat(this.startDate, 'hh')), Number.parseInt(this.dateFormat(this.startDate, 'mm'))]
    }

    return {
      years,
      months,
      days,
      hours,
      times,
      modalAnimation: false,
      dateIndex: 0,
      datevalue: dateProp,
      viewMode: 1,
      passageStart: this.startDate,
      passageEnd: this.endDate,
      showModalView: this.showMutibleDate,
      indicatorStyle: `height: ${Math.round(uni.getSystemInfoSync().screenWidth / (750 / 100))}px;`,
      self: this,
    }
  },
  computed: {
    dualData() {
      const { startDate, endDate, mode, showMutibleDate } = this
      return {
        startDate,
        endDate,
        mode,
        showMutibleDate,
      }
    },
  },
  watch: {
    dualData: {
      handler(hd) {
        this.showModalView = hd.showMutibleDate
        this.modalAnimation = hd.showMutibleDate
        if (hd.mode === 'date') {
          this.viewMode = 1
          const date = new Date(this.dateIndex === 0 ? hd.startDate : hd.endDate)
          if (date) {
            const year = date.getFullYear()
            const month = date.getMonth() + 1
            const day = date.getDate()
            this.datevalue = [year - this.startYear, month - 1, day - 1]
          }
          else {
            this.datevalue = [0, 0, 0]
          }
          this.passageStart = hd.startDate
          this.passageEnd = hd.endDate
        }
        else {
          this.viewMode = 2
          const salue = this.hhmmFormat(this.dateIndex === 0 ? hd.startDate : hd.endDate)
          if (salue) {
            this.datevalue = [Number.parseInt(this.dateFormat(salue, 'hh')), Number.parseInt(this.dateFormat(salue, 'mm'))]
          }

          this.passageStart = this.hhmmFormat(hd.startDate)
          this.passageEnd = this.hhmmFormat(hd.endDate)
        }
      },
      immediate: true,
    },
  },
  created() {
    this.passageStart = this.startDate
    this.passageEnd = this.endDate
  },
  methods: {
    dateFillter(val) {
      if (val != null && val !== undefined && val.length > 0) {
        if (this.viewMode === 1) {
          return this.dateFormat(val, 'yyyy-MM-dd')
        }
        else {
          return this.dateFormat(val, 'hh:mm')
        }
      }
      else {
        return '请选择'
      }
    },
    close() {
      this.showModalView = false
      this.$emit('update:showMutibleDate', false)
    },
    hhmmFormat(date) {
      const vl = `2020/12/12 ${date}:00`
      return vl
    },
    dateFormat(date, fmt) {
      if (date != null && date !== undefined) {
        if (typeof date === 'string') {
          // ios设备不支持new Date(yyyy-mm-dd)格式，必须是new Date(yyyy/mm/dd)"才能格式化，否则就返回空对象了
          date = date.replace(/-/g, '/')
          date = new Date(date)
        }
        let ret
        const opt = {
          'y+': date.getFullYear().toString(), // 年
          'M+': (date.getMonth() + 1).toString(), // 月
          'd+': date.getDate().toString(), // 日
          'h+': date.getHours().toString(), // 时
          'm+': date.getMinutes().toString(), // 分
          's+': date.getSeconds().toString(), // 秒
          // 有其他格式化字符需求可以继续添加，必须转化成字符串
        }
        for (const k in opt) {
          ret = new RegExp(`(${k})`).exec(fmt)
          if (ret) {
            fmt = fmt.replace(ret[1], (ret[1].length === 1) ? (opt[k]) : (opt[k].padStart(ret[1].length, '0')))
          };
        };
        return fmt
      }
      else {
        return ''
      }
    },
    bindMutibleDateChange(e) {
      const val = e.detail.value
      if (this.mode === 'date') {
        const year = this.years[val[0]]
        const month = this.months[val[1]]
        const day = this.days[val[2]]
        if (this.dateIndex === 0) {
          this.passageStart = `${year}-${month < 10 ? (`0${month}`) : month}-${day < 10 ? (`0${day}`) : day}`
        }
        else {
          this.passageEnd = `${year}-${month < 10 ? (`0${month}`) : month}-${day < 10 ? (`0${day}`) : day}`
        }
      }
      else {
        const hour = this.hours[val[0]]
        const time = this.times[val[1]]
        if (this.dateIndex === 0) {
          const date = new Date()
          let p1 = this.dateFormat(date, 'yyyy-MM-dd')
          p1 = `${p1} `

          this.passageStart = `${p1 + (hour < 10 ? (`0${hour}`) : hour)}:${time < 10 ? (`0${time}`) : time}:00`
        }
        else {
          const date = new Date()
          let p1 = this.dateFormat(date, 'yyyy-MM-dd')
          p1 = `${p1} `

          this.passageEnd = `${p1 + (hour < 10 ? (`0${hour}`) : hour)}:${time < 10 ? (`0${time}`) : time}:00`
        }
      }
    },
    dateCancelAction() {
      this.modalAnimation = false
      // eslint-disable-next-line ts/no-this-alias
      const self = this
      setTimeout(() => {
        self.showModalView = false
        self.$emit('onSelected', null)
      }, 350)
    },
    dateOkAction() {
      if (this.passageEnd == null || this.passageEnd.length === 0) {
        uni.showToast({
          title: '未选择结束时间',
          icon: 'none',
        })
        return
      }
      if (this.passageStart > this.passageEnd) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none',
        })
        return
      }
      this.modalAnimation = false

      // eslint-disable-next-line ts/no-this-alias
      const self = this
      const data = {
        start: this.passageStart,
        end: this.passageEnd,
      }
      if (this.viewMode === 2) {
        data.start = this.dateFormat(data.start, 'hh:mm')
        data.end = this.dateFormat(data.end, 'hh:mm')
      }
      setTimeout(() => {
        self.showModalView = false
        self.$emit('onSelected', data)
      }, 350)
    },
    dateAction(e) {
      this.dateIndex = e
      if (e === 0) {
        const date = new Date(Date.parse(this.passageStart.replace(/-/g, '/')))
        if (this.viewMode === 1) {
          const year = date.getFullYear()
          const month = date.getMonth() + 1
          const day = date.getDate()

          this.datevalue = [year - this.startYear, month - 1, day - 1]
        }
        else {
          const hour = this.dateFormat(date, 'hh')
          const minutes = this.dateFormat(date, 'mm')

          this.datevalue = [Number.parseInt(hour), Number.parseInt(minutes)]
        }
      }
      else {
        if (this.passageEnd && this.passageEnd.length > 0) {
          const datevl = new Date(this.passageEnd)
          if (this.viewMode === 1) {
            const year = datevl.getFullYear()
            const month = datevl.getMonth() + 1
            const day = datevl.getDate()

            this.datevalue = [year - this.startYear, month - 1, day - 1]
          }
          else {
            const h = this.dateFormat(datevl, 'hh')
            const m = this.dateFormat(datevl, 'mm')

            this.datevalue = [Number.parseInt(h), Number.parseInt(m)]
          }
        }
        else {
          const datevl = new Date(this.passageStart)
          if (datevl) {
            if (this.viewMode === 1) {
              const year = datevl.getFullYear() + 1
              const month = datevl.getMonth() + 1
              const day = datevl.getDate()

              this.passageEnd = `${year}-${month < 10 ? (`0${month}`) : month}-${day < 10 ? (`0${day}`) : day}`
              this.datevalue = [year - this.startYear, month - 1, day - 1]
            }
            else {
              const hour = this.dateFormat(datevl, 'hh')
              const minutes = this.dateFormat(datevl, 'mm')

              this.datevalue = [Number.parseInt(hour), Number.parseInt(minutes)]
            }
          }
        }
      }
    },
  },
}
</script>

<style scoped lang="scss">
  .ani_start {
    animation: animationShow 0.4s;
  }

  .ani_end {
    animation: animationHide 0.4s;
  }

  @keyframes animationShow {
    from {
      background-color: rgba(0, 0, 0, 0);
      opacity: 0;
    }

    to {
      background-color: rgba(0, 0, 0, 0.55);
      opacity: 1;
    }
  }

  @keyframes animationHide {
    from {
      background-color: rgba(0, 0, 0, 0.55);
      opacity: 1;
    }

    to {
      background-color: rgba(0, 0, 0, 0);
      opacity: 0;
    }
  }

  .view-modal {
    position: fixed;
    top: var(--status-bar-height);
    // bottom: 0;
    height: calc(100% - var(--status-bar-height));
    width: 100%;
    z-index: 999;

    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    background-color: rgba(0, 0, 0, 0.55);

    .ani-btm{
      transform: translateY(640rpx);
    }

    .ani-top{
      bottom: 0;
      transform: translateY(0rpx);
    }
    .date-view {
      position: absolute;
      bottom: 0rpx;
      height: 640rpx;
      width: 100%;
      transition: all 0.25s;
      background-color: white;

      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: center;

      .head-view {
        position: relative;
        width: calc(100% - 70rpx);
        height: 104rpx;

        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;

        .cancel-view {
          position: relative;
          width: 124rpx;
          height: 100%;

          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;

          text {
            position: relative;
            width: 100%;
            font-size: 32rpx;
            color: #333333;

            text-align: left;
          }
        }

        .title-view {
          position: relative;
          height: 100%;

          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;

          text {
            position: relative;
            width: 100%;
            font-size: 30rpx;
            color: #999999;

            text-align: left;
          }
        }

        .ok-view {
          position: relative;
          width: 124rpx;
          height: 100%;

          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;

          text {
            position: relative;
            width: 100%;
            font-size: 32rpx;
            color: #ffba1d;

            text-align: right;
          }
        }
      }

      .mid-view {
        position: relative;
        width: 100%;
        height: 180rpx;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;

        .btn-view {
          position: relative;
          width: 50%;
          height: 100%;

          display: flex;
          flex-direction: row;
          justify-content: center;
          align-items: center;

          .tt-view {
            position: relative;
            width: 100%;
            height: 100%;

            display: flex;
            flex-direction: column;
            justify-content: center;

            .normal-text {
              position: relative;
              width: 100%;
              font-size: 26rpx;
              color: #555555;
              text-align: center;
            }

            .hili-text {
              position: relative;
              width: 100%;
              font-size: 26rpx;
              color: #ffba1d;
              text-align: center;
            }
          }
        }
      }

      picker-view {
        position: relative;
        width: calc(100% - 70rpx);
        height: 430rpx;
        margin-top: 20rpx;
        background-color: white;

        .item {
          line-height: 100rpx;
          text-align: center;
          font-size: 32rpx;
        }
      }
    }
  }
</style>
