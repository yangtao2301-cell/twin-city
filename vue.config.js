const path = require('path')

const title = '孪创城市'
module.exports = {
  publicPath: '/',

  devServer: {
    // 配置服务器
    open: true,
    // 项目运行时候的端口号
    port: 8082,
    // https: false,
    disableHostCheck: true,

    overlay: {
      warnings: true,
      errors: true
    }
  },
  css: {
    sourceMap: true, // 开启 CSS source maps
    loaderOptions: {
      sass: {
        additionalData: "@import '@/styles/common.scss';"
      }
    }
  },
  productionSourceMap: false,
  chainWebpack: config => {
    config.plugin('html').tap(args => {
      args[0].title = title
      return args
    })
    if (process.env.NODE_ENV === 'production') {
      //生产包取消console debugger打印
      config.optimization.minimizer('terser').tap(args => {
        args[0].terserOptions.compress.drop_console = true
        args[0].terserOptions.compress.drop_debugger = true
        args[0].terserOptions.compress.pure_funcs = ['console.log']
        args[0].terserOptions.output = {
          comments: false
        }
        return args
      })
    }
    // 分析打包大小
    if (process.env.npm_config_report) {
      config.plugin('webpack-bundle-analyzer').use(require('webpack-bundle-analyzer').BundleAnalyzerPlugin).end()
    }
  },
  configureWebpack: {
    resolve: {
      extensions: ['.js', '.vue', '.json', '.ts', '.tsx'], // 加入ts 和 tsx
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    }
  }
}
