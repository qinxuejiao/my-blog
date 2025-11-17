import { viteBundler } from '@vuepress/bundler-vite'
import { defaultTheme } from '@vuepress/theme-default'
import { defineUserConfig } from 'vuepress'

export default defineUserConfig({
  bundler: viteBundler(),
  theme: defaultTheme({
    locales: {
      '/en/': {
        selectLanguageName: 'English',
      },
      '/zh/': {
        selectLanguageName: '简体中文',
      }
    }
  }),
  // 当没有设置下面的locales时，默认是这个
  lang: 'zh-CN',
  title: 'xxx静态资源站',
  description: '介绍自己的网站',  
  // 当设置了locales时，下面的会将默认的替换。
  locales: {
    '/en/': {
      lang: 'en-US',
      title: 'English Document',
      description: 'Vue-powered Static Site Generator',
    },
    '/zh/': {
      lang: 'zh-CN',
      title: '中文文档',
      description: 'Vue驱动的静态网站生成器',
    }
  }
})