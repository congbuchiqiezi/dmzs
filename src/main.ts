import { createSSRApp } from 'vue'
import uviewPlus from 'uview-plus'
import Vue3Katex from 'vue3-katex'
import 'katex/dist/katex.min.css'
import App from './App.vue'
import { setupStore } from '@/store'
import ajax from '@/plugins/uni-ajax'

uni.$http = ajax

export function createApp() {
  const app = createSSRApp(App)

  setupStore(app)

  app.use(uviewPlus)

  app.use(Vue3Katex, {
    katexOptions: {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true },
      ],
      output: 'html',
      throwOnError: false,
      errorColor: 'transparent',
    },
  })

  // hack: uview plus timeFormat bug
  const timeFormat = uni.$u.timeFormat
  uni.$u.timeFormat = (time: Date, format: string) => timeFormat(new Date(time), format)

  return {
    app,
  }
}
