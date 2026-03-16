<template>
  <div class="home">
    <el-card class="hero">
      <div class="hero-title">欢迎使用试卷系统</div>
      <div class="hero-sub">题库管理 · 组卷编辑 · 送审流程 · 导出打印</div>

      <div class="quick">
        <div class="quick-title">快捷入口</div>
        <div class="quick-grid">
          <el-button class="quick-btn" type="primary" @click="go('/questions')">题目管理</el-button>
          <el-button class="quick-btn" type="primary" @click="go('/paper')">试卷管理</el-button>
          <el-button class="quick-btn" @click="go('/subjects')">学科管理</el-button>
          <el-button class="quick-btn" @click="go('/chapters')">章节管理</el-button>
          <el-button class="quick-btn" type="success" @click="go('/paper/review')">试卷审核</el-button>
        </div>
      </div>
    </el-card>

    <div class="grid">
      <el-card class="panel">
        <div class="panel-title">推荐流程</div>
        <div class="steps">
          <div class="step">
            <div class="step-no">1</div>
            <div class="step-body">
              <div class="step-title">先维护题库</div>
              <div class="step-desc">在“题目管理”中录入题干、选项、答案与解析。</div>
            </div>
          </div>
          <div class="step">
            <div class="step-no">2</div>
            <div class="step-body">
              <div class="step-title">再组卷编辑</div>
              <div class="step-desc">在“试卷管理”创建试卷，并进入编辑页把题目加入大题。</div>
            </div>
          </div>
          <div class="step">
            <div class="step-no">3</div>
            <div class="step-body">
              <div class="step-title">提交审核与导出</div>
              <div class="step-desc">提交审核选择审核人，通过后支持导出 Word/PDF（学生版/教师版）。</div>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="panel">
        <div class="panel-title">温馨提示</div>
        <div class="tips">
          <div class="tip">编辑权限：只有创建者或具备编辑权限的协作者可修改试卷内容。</div>
          <div class="tip">审核范围：审核页仅展示指派给你的待审核试卷。</div>
          <div class="tip">导出版本：学生版不含答案与解析；教师版包含答案与解析。</div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function go(path) {
  router.push(path)
}
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.hero {
  padding: 6px;
}

.hero-title {
  font-size: 20px;
  font-weight: 800;
  background: linear-gradient(90deg, rgba(125, 211, 252, 0.95), rgba(167, 139, 250, 0.95));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-sub {
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 13px;
}

.quick {
  margin-top: 14px;
}

.quick-title {
  margin-bottom: 10px;
  color: rgba(255, 255, 255, 0.78);
  font-weight: 700;
}

.quick-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.quick-btn {
  border-radius: 10px;
}

.grid {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 14px;
}

.panel-title {
  font-weight: 800;
  color: rgba(255, 255, 255, 0.82);
  margin-bottom: 10px;
}

.steps {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.step {
  display: flex;
  gap: 10px;
  padding: 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.step-no {
  width: 26px;
  height: 26px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  color: rgba(255, 255, 255, 0.85);
  background: linear-gradient(90deg, rgba(125, 211, 252, 0.35), rgba(167, 139, 250, 0.35));
  border: 1px solid rgba(255, 255, 255, 0.10);
}

.step-title {
  font-weight: 800;
  color: rgba(255, 255, 255, 0.86);
  margin-bottom: 4px;
}

.step-desc {
  color: rgba(255, 255, 255, 0.62);
  font-size: 13px;
}

.tips {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tip {
  padding: 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.68);
  font-size: 13px;
  line-height: 1.6;
}

@media (max-width: 1100px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>