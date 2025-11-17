# VuePress介绍：

**VuePress是以Markdown为中心的静态网站生成器，你可以通过搭建VuePress实现个人博客，或者文章的网站展示。它的诞生就是为了支持Vue及其子项目的文档需求，目前大量的开发人员用它来构建自己的文档和博客或者静态网站。**  

# 开始使用VuePress构建项目

> 注意：VuePress要求Node环境必须是v20.9.0以上版本。

构建项目
你可以通过命令行创建，也可以手动创建，我选择手动创建：

命令行创建方式如下：

pnpm、yarn和npm三种方式任选一种即可：

pnpm create vuepress vuepress-starter 
或

yarn create vuepress vuepress-starter
或

npm init vuepress vuepress-starter
手动创建如下：

mkdir vuepress-starter
cd vuepress-starter
初始化项目：

git init
pnpm init
或

git init
yarn init
或

git init
npm init
安装VuePress

# 安装 vuepress 和 vue
pnpm add -D vuepress@next vue
# 安装打包工具和主题
pnpm add -D @vuepress/bundler-vite@next @vuepress/theme-default@next
或

# 安装 vuepress
yarn add -D vuepress@next
# 安装打包工具和主题
yarn add -D @vuepress/bundler-vite@next @vuepress/theme-default@next
或

# 安装 vuepress
npm install -D vuepress@next
# 安装打包工具和主题
npm install -D @vuepress/bundler-vite@next @vuepress/theme-default@next
创建docs文件夹和 docs/.vuepress文件夹

创建VuePress的配置文件 docs/.vuepress/config.js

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
  description: '介绍自己的网站'  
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
文章的目录统一都放在docs文件夹下，大概的目录结构如下：

我做了中英文国际化，所以docs文件夹下会有en和zh两个文件夹，guide是文档的名称，根据文档作用不同分类。每个文档下有images文件夹存放该文档的图片。

├─ docs
│  ├─ .vuepress
│  │  └─ config.js
│  └─ en
│      └─guide
│         └─images
│            └─image_001.png
│         └─getting-started.md
│  └─ zh
│      └─guide
│         └─images
│            └─image_029.png
│         └─getting-started.md
└─ package.json
在这之前你需要将你的文档转为Markdown格式，这里我推荐github上一款好用的软件Word2MD。它可以将word格式的文章转为md格式，速度非常快（谢谢作者的分享🙏），附上软件地址：https://github.com/Iamzhangzixin/word2md。

至于vuepress项目的.gitignore文件配置，可以去网上搜一份通用版本，也可以自己自定义配置。

但要加上如下：

# VuePress 默认临时文件目录
.vuepress/.temp
# VuePress 默认缓存目录
.vuepress/.cache
# VuePress 默认构建生成的静态文件目录
.vuepress/dist
启动开发服务器
可以在package.json中添加一些scripts：

{
  "scripts": {
    "docs:dev": "vuepress dev docs",
    "docs:build": "vuepress build docs"
  }
}
我构建时，这个是已经有的，所以可以忽略。

运行docs:dev脚本启动开发服务器，我用的是pnpm，当然你也可以用yarn或者npm：

pnpm docs:dev
或

yarn docs:dev
或

npm run docs:dev
启动的过程中可能会报错：找不到sass-embedded（如果没报错可以忽略）：

执行命令行：pnpm add -D sass-embedded 安装sass-embedded

pnpm add -D sass-embedded
VuePress会在http://localhost:8080启动一个热重载的开发服务器。当你修改你的Markdown文件时，浏览器的内容会自动更新。

构建你的网站
运行doc:build脚本：

pnpm docs:build
或

yarn docs:build
或

npm run docs:build
docs/.vuepress/dist文件夹下能找到构建生成的静态文件。

接下来就是将这个静态文件部署到nginx上。

nginx上

base配置为"/doc/"。

同时部署了连个Vue服务时，原先的Vue项目和VuePress在nginx上的配置如下：

server {
        listen 80;
        server_name xx_web(你的服务器名);
       
        client_max_body_size 20m;
        charset utf-8;
        #root /root/product;

        location / {
                root /root/product/dist;
                try_files $uri $uri/ /index.html;
                index index.html;
        }
        #配置了转发
        location /doc/ {
                proxy_pass http://localhost:8081/;
        }
}
#在8081上起了vuepress
server {
        listen 8081;
        location / {
                root /root/product/doc/dist;
                try_files $uri $uri/ /index.html;
                index index.html index.htm;
            }
    }