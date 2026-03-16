<template>
  <div class="page">
    <el-card class="mb12">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键字">
          <el-input v-model="query.keyword" clearable style="width: 220px" placeholder="试卷名称/描述" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <el-table :data="tableData" border stripe v-loading="loading">
        <el-table-column type="index" width="60" />
        <el-table-column prop="name" label="试卷名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="creatorName" label="创建人" width="140" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="260">
          <template #default="{ row }">
            <el-button link type="success" @click="openApprove(row)">通过</el-button>
            <el-button link type="danger" @click="openReject(row)">驳回</el-button>
            <el-button link type="primary" @click="openLogs(row)">查看日志</el-button>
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

    <el-dialog v-model="actionDialogVisible" :title="actionTitle" width="520px">
      <el-form label-width="90px">
        <el-form-item label="试卷">
          <div>{{ currentPaper?.name || '-' }}</div>
        </el-form-item>
        <el-form-item label="意见">
          <el-input v-model="remark" type="textarea" :rows="4" placeholder="可填写审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="actionDialogVisible=false">取消</el-button>
        <el-button type="primary" @click="submitAction">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="logsDialogVisible" title="审核日志" width="680px">
      <el-table :data="logs" border stripe>
        <el-table-column label="动作" width="120">
          <template #default="{ row }">
            {{ actionText(row.action) }}
          </template>
        </el-table-column>
        <el-table-column prop="fromStatus" label="原状态" width="90" />
        <el-table-column prop="toStatus" label="新状态" width="90" />
        <el-table-column prop="operatorName" label="操作人" width="140" />
        <el-table-column prop="remark" label="意见" min-width="180" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="时间" width="180" />
      </el-table>
      <template #footer>
        <el-button type="primary" @click="logsDialogVisible=false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { pagePapers } from '../api/paper'
import { approveAudit, rejectAudit, listAuditLogs } from '../api/audit'
import { useUserStore } from '../stores/user'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)

const query = reactive({
  pageNumber: 1,
  pageSize: 10,
  status: 3,
  keyword: ''
})

const store = useUserStore()
if (store.user?.userId) {
  query.reviewerId = store.user.userId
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
  query.keyword = ''
  load()
}

const actionDialogVisible = ref(false)
const actionTitle = ref('')
const actionType = ref('') // approve/reject
const currentPaper = ref(null)
const remark = ref('')

function openApprove(row) {
  currentPaper.value = row
  remark.value = ''
  actionType.value = 'approve'
  actionTitle.value = '审核通过'
  actionDialogVisible.value = true
}

function openReject(row) {
  currentPaper.value = row
  remark.value = ''
  actionType.value = 'reject'
  actionTitle.value = '审核驳回'
  actionDialogVisible.value = true
}

async function submitAction() {
  if (!currentPaper.value) return
  if (actionType.value === 'approve') {
    await approveAudit({ paperId: currentPaper.value.id, remark: remark.value })
    ElMessage.success('已通过')
  } else {
    await rejectAudit({ paperId: currentPaper.value.id, remark: remark.value })
    ElMessage.success('已驳回')
  }
  actionDialogVisible.value = false
  load()
}

const logsDialogVisible = ref(false)
const logs = ref([])

function actionText(action) {
  const map = {
    SUBMIT: '提交',
    APPROVE: '通过',
    REJECT: '驳回'
  }
  return map[action] || action || '-'
}

async function openLogs(row) {
  const res = await listAuditLogs(row.id)
  logs.value = res.data.data || []
  logsDialogVisible.value = true
}

load()
</script>
