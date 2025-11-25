import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import { permission } from '@/directives/permission'

Vue.use(ElementUI)
Vue.config.productionTip = false
// 注册权限指令
Vue.directive('permission', permission)

new Vue({
  router,
  store,
  render: h => h(App),
}).$mount('#app')
