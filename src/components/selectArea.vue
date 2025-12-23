<template>
  <view class="area">
    <view class="area-title">
      <view>当前地区：{{ regionStr || '请选择地区' }}</view>
      <view class="area-title__relocate" @click="relocateClick">
        <u-icon name="map-fill" color="#00C196" size="28rpx" :custom-style="{ marginRight: '10rpx' }" />获取定位
      </view>
    </view>
    <view class="area-content">
      <view class="area-content__province">
        <scroll-view class="scroll" scroll-y="true" :scroll-into-view="provinceScroll" scroll-with-animation="true">
          <view class="scroll-list">
            <view v-for="(item, index) in provinceList" :id="`province_${index}`" :key="index" class="scroll-list__item" :class="{ active: province === item }" @click="provinceClick(item)">
              {{ item }}
            </view>
          </view>
        </scroll-view>
      </view>
      <view class="area-content__city">
        <scroll-view class="scroll" scroll-y="true" :scroll-into-view="cityScroll" scroll-with-animation="true">
          <view class="scroll-list">
            <view v-for="(item, index) in cityList" :id="`city_${index}`" :key="index" class="scroll-list__item city" :class="{ active: city === item.value }" @click="cityClick(item.value)">
              <view>{{ item.name }}</view>
              <u-icon v-if="city === item.value" name="checkmark-circle-fill" color="#00C196" size="32rpx" />
              <view v-else class="circle" />
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    areaInfo: {
      type: Array,
      default: () => ([]),
    },
  },
  emits: ['change'],
  data() {
    return {
      province: null,
      city: null,
    }
  },
  computed: {
    regionStr() {
      return `${this.province || ''}${this.city || ''}`
    },
    provinceList() {
      return this.areaInfo.map(v => v.name)
    },
    cityList() {
      const province = this.areaInfo.find(v => v.name === this.province) || {}
      const children = (province.children || []).map((v) => {
        return {
          name: v.name,
          value: v.name,
        }
      })
      return province.domain === '直辖市' ? [{ name: '全部', value: '' }].concat(children) : children
    },
    provinceScroll() {
      return `province_${this.provinceList.indexOf(this.province)}`
    },
    cityScroll() {
      return `city_${this.cityList.findIndex(v => v.value === this.city)}`
    },
  },
  methods: {
    personalSetting(data) {
      const { region = {} } = data
      const { province = '', city = '' } = region
      this.province = province || this.provinceList[0]
      this.city = city
    },
    // 获取定位
    async relocateClick() {
      try {
        const url = 'https://whois.pconline.com.cn/ipJson.jsp'
        const callbackName = 'IPCallBack'
        const res = await this.jsonp(url, callbackName)
        const { pro: province = '', city = '' } = res || {}
        const provinceItem = this.provinceList.find(v => province.includes(v))
        provinceItem && (this.province = provinceItem)
        const cityItem = this.cityList.find(v => city.includes(v.name))
        cityItem && (this.city = cityItem.value)
        provinceItem && cityItem && this.$emit('change', { province: this.province, city: this.city })
      }
      catch (err) {
        uni.$u.toast(err.msg || '获取定位失败')
      }
    },
    jsonp(url, callbackName) {
      return new Promise((resolve, reject) => {
        uni.showLoading({ title: '加载中', mask: true })
        const script = document.createElement('script')
        script.type = 'text/javascript'
        script.referrerPolicy = 'no-referrer'
        script.src = `${url}?callback=${callbackName}`
        document.body.appendChild(script)
        const reset = () => {
          document.body.removeChild(script)
          delete window[callbackName]
          uni.hideLoading()
        }
        window[callbackName] = (data) => {
          resolve(data)
          reset()
        }
        script.onerror = (err) => {
          reject(err)
          reset()
        }
      })
    },
    provinceClick(item) {
      this.province = item
      this.city = null
    },
    cityClick(value) {
      this.city = value
      this.$emit('change', { province: this.province, city: this.city })
    },
  },
}
</script>

<style lang="scss" scoped>
.area {
  height: 100%;
  background: #fff;
  &-title {
    height: 110rpx;
    padding: 0 40rpx 0 60rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 28rpx;
    font-weight: 500;
    color: #333;
    &__relocate {
      color: #00C196;
      font-size: 24rpx;
      font-weight: normal;
      display: flex;
      align-items: center;
    }
  }
  &-content {
    display: flex;
    height: calc(100% - 110rpx - env(safe-area-inset-bottom));
    &__province {
      width: 224rpx;
      height: 100%;
      background: #f6f6f6;
    }
    &__city {
      flex: 1;
      height: 100%;
    }
    .scroll {
      height: 100%;
      &-list {
        &__item {
          font-size: 26rpx;
          color: #333333;
          font-weight: 500;
          height: 80rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          &.active {
            color: #00C196;
          }
          &.city {
            justify-content: space-between;
            padding: 0 50rpx;
          }
          .circle {
            width: 28rpx;
            height: 28rpx;
            border: 1rpx solid #cccccc;
            border-radius: 50%;
          }
        }
      }
    }
  }
}
</style>
