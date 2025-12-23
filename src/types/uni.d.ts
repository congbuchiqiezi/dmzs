import type { AjaxInstance, AjaxRequestConfig } from 'uni-ajax'

declare global {
  interface Uni {
    $http: AjaxInstance<AjaxRequestConfig>
    $u: {
      [key: string]: any
    }
  }
  const feConfig: {
    api: {
      base: string
      znyx: string
    }
    resourceUrl: string
    login: string
    customerServiceLink: string
  }
}

declare module 'uni-ajax' {
  interface CustomConfig {
    custom?: Partial<{
      loading: boolean
      error: boolean
    }>
  }
}
