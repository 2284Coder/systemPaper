<template>
  <div class="login-page">
    <div class="login-glow" />
    <el-card class="login-card">
      <div class="login-title">试卷系统</div>
      <div class="login-subtitle">Neon Space Edition</div>

      <el-form :model="form" @keyup.enter="onLogin" class="login-form">
        <el-form-item label="账号">
          <el-input v-model="form.username" placeholder="teacher1" />
        </el-form-item>

        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="123456" show-password />
        </el-form-item>

        <el-button type="primary" class="login-btn" @click="onLogin">登录</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { loginApi, meApi } from '../api/auth'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const store = useUserStore()

const form = reactive({
  username: 'teacher1',
  password: '123456'
})

async function onLogin() {
  try {
    const res = await loginApi(form)
    if (res.data.code !== 0) {
      ElMessage.error(res.data.msg || '登录失败')
      return
    }
    store.setToken(res.data.data.token)

    // 可选：登录后拉取当前用户信息
    const me = await meApi()
    store.user = me.data.data

    ElMessage.success('登录成功')
    const redirect = route.query.redirect
    router.push(typeof redirect === 'string' && redirect ? redirect : '/')
  } catch (e) {
    ElMessage.error('登录异常，请检查后端是否启动')
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  position: relative;
}

.login-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(680px 320px at 28% 18%, rgba(125, 211, 252, 0.14), transparent 58%),
    radial-gradient(620px 320px at 72% 26%, rgba(167, 139, 250, 0.16), transparent 62%),
    radial-gradient(760px 420px at 50% 84%, rgba(96, 165, 250, 0.08), transparent 62%);
}

.login-card {
  width: 420px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(12, 16, 30, 0.62);
  backdrop-filter: blur(16px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
}

.login-title {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-align: center;
  background: linear-gradient(90deg, #7dd3fc 0%, #a78bfa 58%, #93c5fd 110%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.login-subtitle {
  margin-top: 6px;
  margin-bottom: 18px;
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}

.login-btn {
  width: 100%;
  height: 40px;
  border-radius: 10px;
}
</style>