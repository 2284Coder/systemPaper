<template>
  <div class="page">

    <!-- ================= 查询区域 ================= -->
    <el-card class="mb12">
      <el-form :inline="true" :model="query">

        <el-form-item label="学科">
          <el-select v-model="query.subjectId" clearable style="width:180px" @change="onQuerySubjectChange">
            <el-option v-for="s in subjectList" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="章节">
          <el-select v-model="query.chapterId" clearable style="width:180px" :disabled="!query.subjectId">
            <el-option v-for="c in chapterList" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="关键字">
          <el-input
              v-model="query.keyword"
              placeholder="题干关键字"
              clearable
              style="width:200px"
          />
        </el-form-item>

        <el-form-item label="题型">
          <el-select v-model="query.type" clearable style="width:120px">
            <el-option label="单选" :value="1"/>
            <el-option label="多选" :value="2"/>
            <el-option label="判断" :value="3"/>
            <el-option label="填空" :value="4"/>
            <el-option label="简答" :value="5"/>
          </el-select>
        </el-form-item>

        <el-form-item label="难度">
          <el-select v-model="query.difficulty" clearable style="width:120px">
            <el-option label="简单" :value="1"/>
            <el-option label="中等" :value="2"/>
            <el-option label="困难" :value="3"/>
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>

        <el-form-item style="float:right">
          <el-button type="success" @click="openAdd">新增题目</el-button>
        </el-form-item>

      </el-form>
    </el-card>


    <!-- ================= 表格区域 ================= -->
    <el-card>
      <el-table :data="tableData" border stripe v-loading="loading">

        <el-table-column type="index" width="60"/>

        <el-table-column prop="type" label="题型" width="100">
          <template #default="{row}">
            <el-tag>{{ typeMap[row.type] }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="difficulty" label="难度" width="100">
          <template #default="{row}">
            <el-tag type="info">{{ diffMap[row.difficulty] }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="score" label="分值" width="80"/>

        <el-table-column prop="stem" label="题干" min-width="300" show-overflow-tooltip/>

        <el-table-column prop="createdAt" label="创建时间" width="180"/>

        <el-table-column label="操作" width="160">
          <template #default="{row}">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>

      </el-table>

      <!-- 分页 -->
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


    <!-- ================= 新增编辑弹窗 ================= -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">

      <el-form :model="form" label-width="80px">

        <el-form-item label="学科">
        <el-select v-model="form.subjectId" placeholder="请选择学科" @change="onFormSubjectChange">
            <el-option
            v-for="item in subjectList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
            />
        </el-select>
        </el-form-item>

        <el-form-item label="章节">
        <el-select v-model="form.chapterId" placeholder="请选择章节" :disabled="!form.subjectId">
            <el-option
            v-for="item in chapterList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
            />
        </el-select>
        </el-form-item>

        <el-form-item label="题型">
          <el-select v-model="form.type">
            <el-option label="单选" :value="1"/>
            <el-option label="多选" :value="2"/>
            <el-option label="判断" :value="3"/>
            <el-option label="填空" :value="4"/>
            <el-option label="简答" :value="5"/>
          </el-select>
        </el-form-item>

        <el-form-item label="难度">
          <el-select v-model="form.difficulty">
            <el-option label="简单" :value="1"/>
            <el-option label="中等" :value="2"/>
            <el-option label="困难" :value="3"/>
          </el-select>
        </el-form-item>

        <el-form-item label="分值">
          <el-input-number v-model="form.score" :min="1"/>
        </el-form-item>

        <el-form-item label="题干">
          <div style="border: 1px solid #dcdfe6; border-radius: 4px;">
            <Toolbar
              :editor="editorRef"
              :defaultConfig="toolbarConfig"
              style="border-bottom: 1px solid #dcdfe6"
            />
            <Editor
              v-model="form.stem"
              :defaultConfig="editorConfig"
              style="height: 220px; overflow-y: hidden"
              @onCreated="handleEditorCreated"
            />
          </div>
        </el-form-item>

        <el-form-item label="选项">
          <el-input
            v-model="optionsText"
            type="textarea"
            :rows="4"
            placeholder="每行一个选项，例如：\nA. ...\nB. ...\nC. ...\nD. ..."
          />
        </el-form-item>

        <el-form-item label="答案">
          <el-input v-model="form.answer"/>
        </el-form-item>

        <el-form-item label="解析">
          <el-input v-model="form.analysis" type="textarea" :rows="3" />
        </el-form-item>

        <el-form-item label="来源">
          <el-input v-model="form.source" placeholder="如：2023期末试卷" />
        </el-form-item>

        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>

      </el-form>

      <template #footer>
        <el-button @click="dialogVisible=false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>

    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, watch, shallowRef, onBeforeUnmount } from "vue"
import { ElMessage, ElMessageBox } from "element-plus"
import { pageQuestion, addQuestion, updateQuestion, deleteQuestion } from "../api/questions"
import { listSubjects } from "../api/subjects"
import { listChapters } from "../api/chapters"
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import '@wangeditor/editor/dist/css/style.css'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)

const subjectList = ref([])
const chapterList = ref([])

const typeMap = {
  1: "单选",
  2: "多选",
  3: "判断",
  4: "填空",
  5: "简答"
}

const diffMap = {
  1: "简单",
  2: "中等",
  3: "困难"
}

const query = reactive({
  pageNumber: 1,
  pageSize: 10,
  subjectId: null,
  chapterId: null,
  keyword: "",
  type: null,
  difficulty: null
})

async function load() {
  loading.value = true
  const res = await pageQuestion(query)
  const data = res.data.data
  tableData.value = data.records
  total.value = data.totalCount
  loading.value = false
}

function reset() {
  query.subjectId = null
  query.chapterId = null
  query.keyword = ""
  query.type = null
  query.difficulty = null
  query.pageNumber = 1
  chapterList.value = []
  load()
}

const dialogVisible = ref(false)
const dialogTitle = ref("")

const optionsText = ref('')

const editorRef = shallowRef()
const toolbarConfig = {}
const editorConfig = {
  placeholder: '请输入题干内容...'
}

function handleEditorCreated(editor) {
  editorRef.value = editor
}

onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor) {
    editor.destroy()
  }
})

const form = reactive({
  id: null,
  subjectId: null,
  chapterId: null,
  type: 1,
  difficulty: 1,
  score: 10,
  stem: '',
  options: '',
  answer: '',
  analysis: '',
  source: '',
  status: 1
})

function syncOptionsFromText() {
  const arr = (optionsText.value || '')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean)
  form.options = JSON.stringify(arr)
}

function syncTextFromOptions() {
  if (!form.options) {
    optionsText.value = ''
    return
  }
  try {
    const arr = JSON.parse(form.options)
    optionsText.value = Array.isArray(arr) ? arr.join('\n') : ''
  } catch (e) {
    optionsText.value = ''
  }
}

async function loadSubjects() {
  const res = await listSubjects()
  subjectList.value = res.data.data
}

async function loadChapters(subjectId) {
  const res = await listChapters(subjectId)
  chapterList.value = res.data.data
}

async function onQuerySubjectChange(val) {
  query.chapterId = null
  chapterList.value = []
  if (val) {
    await loadChapters(val)
  }
}

function onFormSubjectChange() {
  form.chapterId = null
}

watch(() => form.subjectId, (val) => {
  if (val) {
    loadChapters(val)
  } else {
    chapterList.value = []
  }
})

async function openAdd() {
  dialogTitle.value = "新增题目"

  form.id = null
  form.subjectId = null
  form.chapterId = null
  form.type = 1
  form.difficulty = 1
  form.score = 10
  form.stem = ''
  form.options = ''
  form.answer = ''
  form.analysis = ''
  form.source = ''
  form.status = 1

  optionsText.value = ''

  await loadSubjects()

  dialogVisible.value = true
}

async function openEdit(row) {
  dialogTitle.value = "编辑题目"
  Object.assign(form, row)

  syncTextFromOptions()

  await loadSubjects()
  if (form.subjectId) {
    await loadChapters(form.subjectId)
  }

  dialogVisible.value = true
}

async function handleSubmit() {
  syncOptionsFromText()
  if (!form.id) {
    await addQuestion(form)
    ElMessage.success("新增成功")
  } else {
    await updateQuestion(form)
    ElMessage.success("修改成功")
  }
  dialogVisible.value = false
  load()
}

async function handleDelete(row) {
  await ElMessageBox.confirm("确认删除该题目吗？", "提示")
  await deleteQuestion(row.id)
  ElMessage.success("删除成功")
  load()
}

loadSubjects()
load()
</script>