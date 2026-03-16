<template>
  <el-card>
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <h3>学科管理</h3>
      <el-button type="primary" @click="openAdd">新增学科</el-button>
    </div>

    <el-table :data="list" style="width: 100%; margin-top: 12px;">
      <el-table-column prop="id" label="ID" width="80"/>
      <el-table-column prop="name" label="学科名称"/>
      <el-table-column prop="description" label="描述"/>
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button size="small" @click="openEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="onDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="学科" width="400px">
      <el-form :model="form">
        <el-form-item label="名称">
          <el-input v-model="form.name"/>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description"/>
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
import { listSubjects, addSubject, updateSubject, deleteSubject } from '../api/subjects'

const list = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(null)

const form = reactive({
  name: '',
  description: ''
})

async function load() {
  const res = await listSubjects()
  list.value = res.data.data
}

function openAdd() {
  isEdit.value = false
  editId.value = null
  form.name = ''
  form.description = ''
  dialogVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  editId.value = row.id
  form.name = row.name
  form.description = row.description
  dialogVisible.value = true
}

async function onSubmit() {
  if (!form.name) {
    ElMessage.warning('请输入学科名称')
    return
  }
  if (isEdit.value) {
    await updateSubject(editId.value, form)
    ElMessage.success('修改成功')
  } else {
    await addSubject(form)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  load()
}

async function onDelete(id) {
  await ElMessageBox.confirm('确定删除吗？', '提示')
  await deleteSubject(id)
  ElMessage.success('删除成功')
  load()
}

onMounted(load)
</script>