# 孪创启航营-孪创城市

融合孪生与创新，孪创启航营将带领你进入数字孪生领域的无限可能。

零基础带你学习飞渡DTS SDK二次开发，相关连接如下

* [孪创启航营的个人空间-孪创启航营个人主页-哔哩哔哩视频 (bilibili.com)](https://gitee.com/link?target=https%3A%2F%2Fspace.bilibili.com%2F3546701996492815)
* [DTS - DTS数字孪生 - 飞渡科技 (freedo3d.com)](https://gitee.com/link?target=https%3A%2F%2Fwww.freedo3d.com%2F)
* 公众号、视频号：孪创启航营

# 初始化代码说明

## 目录说明

- `node_modules` -- *所有的项目依赖包都放在这个目录下*
- `public` -- *公共文件夹*
    - `aircity` --- *放的连接视频流及配置项的 js 文件(ac.min.js ac_conf.js userinfo.js)*
    - `favicon.ico` -- *网站的显示图标*
    - `index.html` -- *入口的 html 文件*
- `src` -- *源文件目录，编写的代码基本都在这个目录下*
    - `assets` -- *放置静态文件的目录，比如 logo.png 就放在这里*
    - `Layout` -- *页面布局文件，例如顶部栏、视频流等*
    - `components` -- *Vue 的组件文件，自定义的组件都会放到这*
    - `router` -- *vue-router vue 路由的配置文件*
    - `store` -- *状态管理器*
    - `App.vue` -- *根组件*
    - `main.ts` -- *入口文件，因为采用了 TypeScript 所以是 ts 结尾*
    - `shims-vue.d.ts` -- *类文件(也叫定义文件)，因为.vue 结尾的文件在 ts 中不认可，所以要有定义文件*
- `.browserslistrc` -- *在不同前端工具之间公用目标浏览器和 node 版本的配置文件，作用是设容性*
- `.env.development`  -- *开发环境变量*
- `.env.production`   -- *生产环境变量*
- `.eslintrc.js` -- *Eslint 的配置文件*
- `.gitignore` -- *用来配置那些文件不归 git 管理*
- `package.json` -- *命令配置和包管理文件*
- `README.md`  -- *项目的说明文件，使用 markdown 语法进行编写*
- `vue.config.json` -- *请求代理, webpack 配置, 打包输出等都会在这里配置*
- `yarn.lock` -- *使用 yarn 后自动生成的文件，由 Yarn 管理，安装 yarn 包时的重要信息存储到 yarn.lock 文件中*

## 其他

**DTS官网地址：**[https://dtsdoc.g-bim.cn/](https://dtsdoc.g-bim.cn/)

**接口文档：**[http://sdk.g-bim.cn/doc/api/index.html](http://sdk.g-bim.cn/doc/api/index.html) -- 以安装的cloud软件版本里面的文档为准 

**联系邮箱：**[zengyusen@freedotech.com](mailto:zengyusen@freedotech.com)

### 飞渡全景资源

将仓库中的 `public/panorama/gate-of-the-orient.jpg` 复制到飞渡渲染机的
`<HostConfig.Path>/assets/image/city-gate-of-the-orient.jpg`。
本机默认目录为 `D:/SDK/assets/image/`。更换图片时同步更新渲染机副本。
进入城市总览后点击“虚拟现实”打开全景，再次点击退出。
