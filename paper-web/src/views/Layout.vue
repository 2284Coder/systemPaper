<template>
  <el-container class="app-shell">
    <el-aside width="220px" class="app-aside">
      <div class="brand">
        <div class="brand-title">试卷系统</div>
        <div class="brand-sub">Neon Space</div>
      </div>
      <el-menu router :default-active="$route.path" class="app-menu">
        <el-menu-item index="/">首页</el-menu-item>
        <el-menu-item index="/subjects">学科管理</el-menu-item>
        <el-menu-item index="/chapters">章节管理</el-menu-item>
        <el-menu-item index="/questions">题目管理</el-menu-item>
        <el-menu-item index="/paper">试卷管理</el-menu-item>
        <el-menu-item index="/paper/review">试卷审核</el-menu-item>
      </el-menu>
    </el-aside>

    <el-container class="app-main">
      <el-header class="app-header">
        <div class="welcome">欢迎：{{ store.user?.username || '未登录' }}</div>
        <el-button type="danger" size="small" @click="logout">退出</el-button>
      </el-header>

      <el-main class="app-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useUserStore } from '../stores/user'
import { useRouter } from 'vue-router'

const store = useUserStore()
const router = useRouter()

function logout() {
  store.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-shell {
  height: 100vh;
  background: transparent;
}

.app-aside {
  background: rgba(10, 14, 28, 0.70);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(14px);
}

.brand {
  padding: 18px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-title {
  font-weight: 800;
  font-size: 16px;
  background: linear-gradient(90deg, #7dd3fc 0%, #a78bfa 62%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.brand-sub {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.55);
}

.app-menu {
  border-right: none;
  background: transparent;
}

.app-main {
  background: transparent;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 56px;
  background: rgba(12, 16, 30, 0.48);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(14px);
}

.welcome {
  color: rgba(255, 255, 255, 0.8);
}

.app-content {
  padding: 18px;
}
</style>