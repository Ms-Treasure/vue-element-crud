import Vue from 'vue'
import VueRouter from 'vue-router'
import UserManagement from '@/views/UserManagement.vue'
import LogisticsManagement from '@/views/LogisticsManagement.vue'
import LogisticsManagementAll from '@/views/LogisticsManagementAll.vue'
import SimpleUserManagement from '@/views/SimpleUserManagement.vue'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    redirect: '/users'
  },
  {
    path: '/users',
    name: 'UserManagement',
    component: UserManagement,
    meta: {
      title: '用户管理'
    }
  },
  {
    path: '/logistics',
    name: 'LogisticsManagement',
    component: LogisticsManagement,
    meta: {
      title: '物流管理'
    }
  },
   {
    path: '/logisticsall',
    name: 'LogisticsManagementAll',
    component: LogisticsManagementAll,
    meta: {
      title: '物流管理All'
    }
  },
    {
    path: '/simpleUserManagement',
    name: 'SimpleUserManagement',
    component: SimpleUserManagement,
    meta: {
      title: '用户管理All'
    }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 路由守卫，设置页面标题
router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title + ' - Vue Element CRUD'
  }
  next()
})

export default router