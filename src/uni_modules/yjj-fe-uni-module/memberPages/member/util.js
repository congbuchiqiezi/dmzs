import { isHFSApp, isHarmony } from '@/uni_modules/hfs-fe-uni-plugins'

export const IAPId = {
  coin: 'com.HFSParent.coin.',
  member: 'com.HFSParent.member.',
}

export const payThroughEnum = {
  Mini: { payThrough: 1000, title: '微信支付' }, // 微信小程序
  H5Wechat: { payThrough: 1001, title: '微信支付' }, // H5微信
}
export const payThroughMap = {
  1000: '微信',
  1001: '微信',
}

export const onlyShowReportExam = [2420619, 2420618, 2420617, 2420616, 2420615, 2420614, 2420511, 2420504]

export function payThroughType(payThrough) {
  const wechatList = [payThroughEnum.H5Wechat, payThroughEnum.IOSWechat, payThroughEnum.AndroidWechat, payThroughEnum.HarmonyWechat]
  const alipayList = [payThroughEnum.AndroidAlipay, payThroughEnum.HarmonyAlipay]
  if (payThrough === payThroughEnum.Mini.payThrough)
    return 'mini'
  if (payThrough === payThroughEnum.IOSIAP.payThrough)
    return 'iap'
  if (wechatList.some(v => v.payThrough === payThrough))
    return 'wechat'
  if (alipayList.some(v => v.payThrough === payThrough))
    return 'alipay'
}

export function payThroughList() {
  const platform = uni.$u.platform
  const platformMap = {
    weixin: () => [payThroughEnum.Mini],
    h5: () => {
      const os = uni.$u.os()
      if (isHarmony())
        return [payThroughEnum.HarmonyWechat, payThroughEnum.HarmonyAlipay]
      if (isHFSApp()) {
        const osOptions = {
          android: [payThroughEnum.AndroidWechat, payThroughEnum.AndroidAlipay],
          ios: [payThroughEnum.IOSWechat],
        }
        return osOptions[os]
      }
      return [payThroughEnum.H5Wechat]
    },
  }
  return platformMap[platform] ? platformMap[platform]() : []
};

export function deviceType() {
  const platform = uni.$u.platform
  const platformMap = {
    weixin: () => 7,
    h5: () => {
      const os = uni.$u.os()
      if (isHarmony())
        return 10
      if (isHFSApp()) {
        const osOptions = {
          android: 1,
          ios: 2,
        }
        return osOptions[os]
      }
      return 5
    },
  }
  return platformMap[platform] ? platformMap[platform]() : 6
}
