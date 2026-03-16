<template>
  <div class="page">
    <el-card class="mb12">
      <el-form :inline="true" :model="query">
        <el-form-item label="学科">
          <el-select v-model="query.subjectId" clearable style="width: 180px" @change="onSubjectChange">
            <el-option v-for="s in subjectList" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="章节">
          <el-select v-model="query.chapterId" clearable style="width: 180px" :disabled="!query.subjectId">
            <el-option v-for="c in chapterList" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="老师">
          <el-input v-model="query.teacherName" clearable style="width: 180px" placeholder="用户名/昵称" />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="query.status" clearable style="width: 140px">
            <el-option label="草稿" :value="1" />
            <el-option label="编辑中" :value="2" />
            <el-option label="待审核" :value="3" />
            <el-option label="已通过" :value="4" />
            <el-option label="已驳回" :value="5" />
            <el-option label="已归档" :value="6" />
          </el-select>
        </el-form-item>

        <el-form-item label="关键字">
          <el-input v-model="query.keyword" clearable style="width: 220px" placeholder="试卷名称/描述" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>

        <el-form-item style="float:right">
          <el-button type="success" @click="openCreate">新增试卷</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="index" width="60" />
        <el-table-column prop="name" label="试卷名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="description" label="描述" min-width="240" show-overflow-tooltip />
        <el-table-column prop="totalScore" label="总分" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creatorName" label="创建人" width="140" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="360">
          <template #default="{ row }">
            <div class="action-row">
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button link type="primary" @click="goEditor(row)">编辑结构</el-button>
              <el-button link type="warning" :disabled="!canSubmitAudit(row.status)" @click="openSubmitAudit(row)">提交审核</el-button>
              <el-dropdown @command="cmd => handleExportCmd(row, cmd)">
                <el-button link type="primary">导出</el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="word_student">Word-学生版</el-dropdown-item>
                    <el-dropdown-item command="word_teacher">Word-教师版</el-dropdown-item>
                    <el-dropdown-item command="pdf_student">PDF-学生版</el-dropdown-item>
                    <el-dropdown-item command="pdf_teacher">PDF-教师版</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button link type="primary" @click="openCollaborators(row)">协作者</el-button>
              <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="mt12" style="text-align:right">
        <el-pagination
          background
          layout="total, prev, pager, next"
          :total="total"
          v-model:current-page="query.pageNumber"
          v-model:page-size="query.pageSize"
          @current-change="load"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="试卷名称">
          <el-input v-model="form.name" placeholder="请输入试卷名称" />
        </el-form-item>

        <el-form-item label="试卷描述">
          <el-input v-model="form.description" type="textarea" placeholder="可不填" />
        </el-form-item>

        <el-form-item label="试卷总分">
          <el-input-number v-model="form.totalScore" :min="0" />
        </el-form-item>

        <el-form-item label="试卷状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="草稿" :value="1" />
            <el-option label="编辑中" :value="2" />
            <el-option label="待审核" :value="3" />
            <el-option label="已通过" :value="4" />
            <el-option label="已驳回" :value="5" />
            <el-option label="已归档" :value="6" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="collabDialogVisible" title="协作者管理" width="720px">
      <el-form :inline="true" style="margin-bottom: 12px;">
        <el-form-item label="用户关键字">
          <div class="user-search-row">
            <el-input
              v-model="userKeyword"
              clearable
              class="user-keyword"
              @keyup.enter="searchUsers"
            />
            <el-button class="user-search-btn" type="primary" @click="searchUsers">搜索</el-button>
          </div>
        </el-form-item>
        <el-form-item label="选择用户">
          <el-select v-model="newCollabUserId" filterable placeholder="Select" style="width: 220px" @visible-change="onUserSelectVisible">
            <el-option v-for="u in userOptions" :key="u.id" :label="u.nickname ? (u.nickname + ' (' + u.username + ')') : u.username" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="权限">
          <el-select v-model="newPermission" style="width: 120px">
            <el-option label="可编辑" :value="1" />
            <el-option label="只读" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="addCollab">添加/更新</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="collaborators" border stripe>
        <el-table-column prop="userId" label="用户ID" width="90" />
        <el-table-column prop="username" label="用户名" width="140" />
        <el-table-column prop="nickname" label="用户昵称" width="140" />
        <el-table-column prop="permission" label="权限" width="120">
          <template #default="{ row }">
            <el-tag :type="row.permission === 1 ? 'success' : 'info'">{{ row.permission === 1 ? '可编辑' : '只读' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" width="180" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button link type="danger" @click="removeCollab(row.id)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="collabDialogVisible=false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="submitDialogVisible" title="提交审核" width="560px">
      <el-form label-width="90px">
        <el-form-item label="试卷">
          <div>{{ submitPaper?.name || '-' }}</div>
        </el-form-item>
        <el-form-item label="审核人">
          <div class="reviewer-row">
            <el-input
              v-model="reviewerKeyword"
              clearable
              class="reviewer-keyword"
              placeholder="搜索用户名/昵称"
              @keyup.enter="searchReviewers"
            />
            <el-button class="reviewer-search-btn" type="primary" @click="searchReviewers">搜索</el-button>
            <el-select v-model="reviewerId" filterable class="reviewer-select" @visible-change="searchReviewers">
              <el-option v-for="u in reviewerOptions" :key="u.id" :label="u.nickname ? (u.nickname + ' (' + u.username + ')') : u.username" :value="u.id" />
            </el-select>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="submitDialogVisible=false">取消</el-button>
        <el-button type="primary" @click="handleSubmitAudit">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.action-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.user-search-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-keyword {
  width: 200px;
}

.user-search-btn {
  flex: none;
}

.reviewer-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.reviewer-keyword {
  width: 200px;
}

.reviewer-search-btn {
  flex: none;
}

.reviewer-select {
  flex: 1;
  min-width: 200px;
}
</style>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listSubjects } from '../api/subjects'
import { listChapters } from '../api/chapters'
import { pagePapers, createPaper, updatePaper, deletePaper } from '../api/paper'
import { submitAudit } from '../api/audit'

import { listCollaborators, addCollaborator, deleteCollaborator } from '../api/collaborators'
import { listUsers } from '../api/users'
import { exportWord, exportPdf } from '../api/export'

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const total = ref(0)

const subjectList = ref([])
const chapterList = ref([])

const query = reactive({
  pageNumber: 1,
  pageSize: 10,
  subjectId: null,
  chapterId: null,
  status: null,
  keyword: '',
  teacherName: ''
})

function statusText(v) {
  if (v === 1) return '草稿'
  if (v === 2) return '编辑中'
  if (v === 3) return '待审核'
  if (v === 4) return '已通过'
  if (v === 5) return '已驳回'
  if (v === 6) return '已归档'
  return '-'
}

function statusTagType(v) {
  if (v === 1) return 'info'
  if (v === 2) return ''
  if (v === 3) return 'warning'
  if (v === 4) return 'success'
  if (v === 5) return 'danger'
  if (v === 6) return 'info'
  return ''
}

function canSubmitAudit(status) {
  return status === 1 || status === 2 || status === 5
}

function downloadBlob(res, filename) {
  const blob = new Blob([res.data])
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.URL.revokeObjectURL(url)
}

async function handleExportCmd(row, cmd) {
  const [type, version] = cmd.split('_')
  if (type === 'word') {
    const res = await exportWord(row.id, version)
    downloadBlob(res, `${row.name || 'paper'}-${version}.docx`)
  } else {
    const res = await exportPdf(row.id, version)
    downloadBlob(res, `${row.name || 'paper'}-${version}.pdf`)
  }
}

async function loadSubjects() {
  const res = await listSubjects()
  subjectList.value = res.data.data || []
}

async function onSubjectChange(val) {
  query.chapterId = null
  chapterList.value = []
  if (val) {
    const res = await listChapters(val)
    chapterList.value = res.data.data || []
  }
}

async function load() {
  loading.value = true
  const res = await pagePapers(query)
  const data = res.data.data
  tableData.value = data.records || []
  total.value = data.totalCount || 0
  loading.value = false
}

function reset() {
  query.pageNumber = 1
  query.pageSize = 10
  query.subjectId = null
  query.chapterId = null
  query.status = null
  query.keyword = ''
  query.teacherName = ''
  chapterList.value = []
  load()
}

const dialogVisible = ref(false)
const dialogTitle = ref('')

const form = reactive({
  id: null,
  name: '',
  description: '',
  totalScore: 0,
  status: 1
})

function openCreate() {
  dialogTitle.value = '新增试卷'
  form.id = null
  form.name = ''
  form.description = ''
  form.totalScore = 0
  form.status = 1
  dialogVisible.value = true
}

function openEdit(row) {
  dialogTitle.value = '编辑试卷'
  form.id = row.id
  form.name = row.name
  form.description = row.description
  form.totalScore = row.totalScore
  form.status = row.status
  dialogVisible.value = true
}

async function submit() {
  if (!form.name) {
    ElMessage.warning('请输入试卷名称')
    return
  }

  if (!form.id) {
    const res = await createPaper({
      name: form.name,
      description: form.description,
      totalScore: form.totalScore,
      status: form.status
    })
    const newId = res.data.data
    ElMessage.success('新增成功')
    dialogVisible.value = false
    await load()
    router.push({ path: '/paper/editor', query: { paperId: newId, paperName: form.name } })
    return
  }

  await updatePaper({
    id: form.id,
    name: form.name,
    description: form.description,
    totalScore: form.totalScore,
    status: form.status
  })
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

function goEditor(row) {
  router.push({ path: '/paper/editor', query: { paperId: row.id, paperName: row.name } })
}

const submitDialogVisible = ref(false)
const submitPaper = ref(null)
const reviewerKeyword = ref('')
const reviewerOptions = ref([])
const reviewerId = ref(null)

async function openSubmitAudit(row) {
  submitPaper.value = row
  reviewerKeyword.value = ''
  reviewerOptions.value = []
  reviewerId.value = null
  submitDialogVisible.value = true
  await searchReviewers()
}

async function searchReviewers() {
  try {
    const res = await listUsers(reviewerKeyword.value)
    reviewerOptions.value = res.data.data || []
    if (reviewerOptions.value.length === 0) {
      ElMessage.warning('未找到匹配用户')
    }
  } catch (e) {
    reviewerOptions.value = []
    ElMessage.error('搜索失败：请先登录')
  }
}

async function handleSubmitAudit() {
  if (!submitPaper.value) return
  if (!reviewerId.value) {
    ElMessage.warning('请选择审核人')
    return
  }
  await ElMessageBox.confirm('确认提交审核吗？提交后将进入待审核状态', '提示')
  await submitAudit({ paperId: submitPaper.value.id, reviewerId: reviewerId.value })
  ElMessage.success('已提交审核')
  submitDialogVisible.value = false
  load()
}

const collabDialogVisible = ref(false)
const collabPaper = ref(null)
const collaborators = ref([])

const userKeyword = ref('')
const userOptions = ref([])
const newCollabUserId = ref(null)
const newPermission = ref(1)

async function openCollaborators(row) {
  collabPaper.value = row
  collaborators.value = []
  newCollabUserId.value = null
  newPermission.value = 1
  userKeyword.value = ''
  userOptions.value = []
  await refreshCollaborators()
  collabDialogVisible.value = true
  await searchUsers()
}

async function onUserSelectVisible(visible) {
  if (visible) {
    await searchUsers()
  }
}

async function refreshCollaborators() {
  if (!collabPaper.value) return
  const res = await listCollaborators(collabPaper.value.id)
  collaborators.value = res.data.data || []
}

async function searchUsers() {
  try {
    const res = await listUsers(userKeyword.value)
    userOptions.value = res.data.data || []
    if (userOptions.value.length === 0) {
      ElMessage.warning('未找到匹配用户')
    }
  } catch (e) {
    userOptions.value = []
    ElMessage.error('搜索失败：请先登录')
  }
}

async function addCollab() {
  if (!collabPaper.value || !newCollabUserId.value) {
    ElMessage.warning('请选择用户')
    return
  }
  await addCollaborator({
    paperId: collabPaper.value.id,
    userId: newCollabUserId.value,
    permission: newPermission.value
  })
  ElMessage.success('已添加/更新协作者')
  newCollabUserId.value = null
  await refreshCollaborators()
}

async function removeCollab(id) {
  await deleteCollaborator(id)
  ElMessage.success('已移除')
  await refreshCollaborators()
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确认删除该试卷吗？', '提示')
  await deletePaper(row.id)
  ElMessage.success('删除成功')
  load()
}

loadSubjects()
load()
</script>
