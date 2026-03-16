<template>
  <el-card>
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h3>章节管理</h3>
    </div>

    <!-- 选择学科 -->
    <div style="margin: 12px 0; display:flex; gap:12px; align-items:center;">
      <span>选择学科：</span>
      <el-select v-model="subjectId" placeholder="请选择学科" style="width: 240px" @change="loadChapters">
        <el-option v-for="s in subjects" :key="s.id" :label="s.name" :value="s.id"/>
      </el-select>

      <el-button type="primary" :disabled="!subjectId" @click="openAdd">
        新增章节
      </el-button>
    </div>

    <!-- 章节表格 -->
    <el-table :data="chapters" style="width:100%;">
      <el-table-column prop="id" label="ID" width="80"/>
      <el-table-column prop="name" label="章节名称"/>
      <el-table-column prop="sortNo" label="排序" width="100"/>
      <el-table-column label="操作" width="160">
        <template #default="scope">
          <el-button size="small" @click="openEdit(scope.row)">编辑</el-button>
          <el-button type="danger" size="small" @click="onDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑章节弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400px">
      <el-form :model="form">
        <el-form-item label="章节名称">
          <el-input v-model="form.name" placeholder="如：第一章 Java基础"/>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sortNo" :min="1"/>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible=false">取消</el-button>
        <el-button type="primary" @click="onSubmit">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listSubjects } from '../api/subjects'
import { listChapters, addChapter, updateChapter, deleteChapter } from '../api/chapters'

const subjects = ref([])
const chapters = ref([])

const subjectId = ref(null)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const editId = ref(null)
const form = reactive({
  name: '',
  sortNo: 1
})

// 加载学科列表
async function loadSubjects() {
  const res = await listSubjects()
  subjects.value = res.data.data
}

// 加载章节列表（按学科）
async function loadChapters() {
  if (!subjectId.value) return
  const res = await listChapters(subjectId.value)
  chapters.value = res.data.data
}

function openAdd() {
  dialogTitle.value = '新增章节'
  editId.value = null
  form.name = ''
  form.sortNo = 1
  dialogVisible.value = true
}

function openEdit(row) {
  dialogTitle.value = '编辑章节'
  editId.value = row.id
  form.name = row.name
  form.sortNo = row.sortNo
  dialogVisible.value = true
}

async function onSubmit() {
  if (!form.name) {
    ElMessage.warning('请输入章节名称')
    return
  }

  if (!editId.value) {
    await addChapter({
      subjectId: subjectId.value,
      name: form.name,
      sortNo: form.sortNo
    })
    ElMessage.success('新增章节成功')
  } else {
    await updateChapter(editId.value, {
      subjectId: subjectId.value,
      name: form.name,
      sortNo: form.sortNo
    })
    ElMessage.success('更新章节成功')
  }

  dialogVisible.value = false
  loadChapters()
}

async function onDelete(id) {
  await ElMessageBox.confirm('确定删除该章节吗？', '提示')
  await deleteChapter(id)
  ElMessage.success('删除成功')
  loadChapters()
}

onMounted(async () => {
  await loadSubjects()
})
</script>