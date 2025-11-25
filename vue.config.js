const path = require('path')

function resolve(dir) {
  return path.join(__dirname, dir)
}

module.exports = {
  // 基本路径
  publicPath: '/',
  
  // 输出文件目录
  outputDir: 'dist',
  
  // 静态资源目录 (js, css, img, fonts)
  assetsDir: 'static',
  
  // 是否在生产环境下生成 sourceMap
  productionSourceMap: false,
  
  // 开发服务器配置
  devServer: {
    port: 8080,
    open: true, // 自动打开浏览器
    overlay: {
      warnings: false,
      errors: true
    },
    // 代理配置
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: {
          '^/api': ''
        }
      }
    }
  },
  
  // webpack配置
  configureWebpack: {
    // 提供源映射以调试
    devtool: process.env.NODE_ENV === 'production' ? 'source-map' : 'cheap-module-source-map',
    
    resolve: {
      alias: {
        '@': resolve('src')
      }
    }
  },
  
  // 链式配置webpack
  chainWebpack: config => {
    // 修复HMR
    config.resolve.symlinks(true)
    
    // 设置标题
    config.plugin('html').tap(args => {
      args[0].title = 'Vue Element CRUD 管理系统'
      return args
    })
    
    // 添加分析工具
    if (process.env.npm_config_report) {
      config
        .plugin('webpack-bundle-analyzer')
        .use(require('webpack-bundle-analyzer').BundleAnalyzerPlugin)
    }
  },
  
  // css配置
  css: {
    // 是否提取css到单独文件
    extract: process.env.NODE_ENV === 'production',
    // 开启css source map
    sourceMap: false,
    // css预设器配置
    loaderOptions: {
      sass: {
        // 全局引入变量
        additionalData: `@import "~@/styles/variables.scss";`
      }
    }
  },
  
  // 第三方插件配置
  pluginOptions: {
    // 某些插件的配置...
  }
}