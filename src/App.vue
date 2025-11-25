<template>
  <div id="app">
    <el-container v-if="$route.path !== '/login'">
      <el-header style="background: #409EFF; color: white;">
        <div style="display: flex; justify-content: space-between; align-items: center; height: 100%;">
          <h1 style="margin: 0;">Vue Element CRUD 管理系统</h1>
          <div>
            <el-button type="text" style="color: white;">管理员</el-button>
          </div>
        </div>
      </el-header>
      
      <el-container>
        <el-aside width="200px" style="background: #545c64; min-height: calc(100vh - 60px);">
          <el-menu
            :default-active="$route.path"
            background-color="#545c64"
            text-color="#fff"
            active-text-color="#ffd04b"
            router
          >
            <el-menu-item index="/users">
              <i class="el-icon-user"></i>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="/logistics">
              <i class="el-icon-truck"></i>
              <span>物流管理</span>
            </el-menu-item>
             <el-menu-item index="/logisticsall">
              <i class="el-icon-truck"></i>
              <span>物流管理All</span>
            </el-menu-item>
              <el-menu-item index="/simpleUserManagement">
              <i class="el-icon-truck"></i>
              <span>用户管理All</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
        
        <el-main style="padding: 0;">
          <router-view/>
        </el-main>
      </el-container>
    </el-container>
    
    <router-view v-else/>
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
#app {
  font-family: 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.el-header {
  padding: 0 20px;
}

.el-aside {
  overflow: hidden;
}

.el-menu {
  border: none;
}
</style>