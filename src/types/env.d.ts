/// <reference types="vite/client" />
/// <reference types="node" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'uview-plus'

declare module 'vue3-katex'

declare module '@/uni_modules/hfs-fe-uni-plugins'
