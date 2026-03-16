<template>
  <div class="editor-page">
    <div class="page-title">
      <h2>试卷编辑</h2>
      <div class="paper-info">
        当前试卷：{{ paperName }}（ID：{{ paperId }}）
      </div>
    </div>

    <div class="editor-container">
      <!-- 左侧题库 -->
      <div class="left-panel">
        <div class="panel-header">
          <h3>题库</h3>
        </div>

        <el-table :data="questionList" height="620" border>
          <el-table-column prop="stem" label="题干" min-width="260" show-overflow-tooltip />

          <el-table-column label="题型" width="100">
            <template #default="{ row }">
              <el-tag size="small">{{ typeMap[row.type] || "未知" }}</el-tag>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="110">
            <template #default="{ row }">
              <el-button
                v-if="isQuestionAdded(row.id)"
                size="small"
                type="info"
                disabled
              >
                已加入
              </el-button>

              <el-button
                v-else
                size="small"
                type="primary"
                :disabled="!canEdit"
                @click="openAddItemDialog(row)"
              >
                加入
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 右侧试卷结构 -->
      <div class="right-panel">
        <div class="panel-header">
          <h3>试卷结构</h3>
          <div class="panel-actions">
            <span class="paper-total">总分：{{ paperTotalScore }} 分</span>
          <el-button type="primary" size="small" :disabled="!canEdit" @click="openAddSectionDialog">
            新增大题
          </el-button>
          </div>
        </div>

        <div v-if="sections.length === 0" class="empty-box">
          请先新增大题
        </div>

        <div ref="sectionsContainerRef">
          <div
            v-for="section in sections"
            :key="section.id"
            class="section-box"
            :data-id="section.id"
          >
          <div class="section-title-row">
            <h4>{{ section.title }}</h4>
            <span class="section-meta">排序：{{ section.sort }}</span>
          </div>

          <div v-if="section.items.length === 0" class="section-empty">
            暂无题目
          </div>

          <div class="items-container" :data-section-id="section.id">
            <div
              v-for="item in section.items"
              :key="item.id"
              class="item-box"
              :data-id="item.id"
            >
            <div class="item-left">
              {{ item.stem }}（{{ item.score }}分）
            </div>

            <div class="item-right">
              <el-button
                type="danger"
                link
                :disabled="!canEdit"
                @click="handleDeleteItem(item.id)"
              >
                删除
              </el-button>
            </div>
          </div>
          </div>
        </div>
        </div>
      </div>
    </div>

    <!-- 新增大题弹窗 -->
    <el-dialog v-model="sectionDialogVisible" title="新增大题" width="500px">
      <el-form label-width="90px">
        <el-form-item label="大题名称">
          <el-input
            v-model="newSection.title"
            placeholder="例如：一、单选题"
          />
        </el-form-item>

        <el-form-item label="排序">
          <el-input-number v-model="newSection.sort" :min="1" />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="newSection.remark"
            placeholder="可不填，例如：本大题共10题"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="sectionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="addSection">确定</el-button>
      </template>
    </el-dialog>

    <!-- 选择加入哪个大题 -->
    <el-dialog v-model="addItemDialogVisible" title="选择加入大题" width="500px">
      <el-form label-width="90px">
        <el-form-item label="当前题目">
          <div class="selected-question-preview">
            {{ selectedQuestion?.stem || "-" }}
          </div>
        </el-form-item>

        <el-form-item label="选择大题">
          <el-select
            v-model="selectedSectionId"
            placeholder="请选择大题"
            style="width: 100%"
          >
            <el-option
              v-for="section in sections"
              :key="section.id"
              :label="section.title"
              :value="section.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="分值">
          <el-input-number v-model="selectedScore" :min="1" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="addItemDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddItem">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, onBeforeUnmount } from "vue"
import { useRoute } from "vue-router"
import { ElMessage, ElMessageBox } from "element-plus"
import Sortable from 'sortablejs'
import { pageQuestion } from "../api/questions"
import {
  addItem,
  getItemList,
  getSectionList,
  addSection as apiAddSection,
  deleteItem,
  updateSectionSorts,
  updateItemSorts,
  canEditPaper
} from "../api/paper"

const route = useRoute()

// 从路由拿试卷信息；如果你后面做“试卷列表 -> 编辑试卷”，这里就能直接复用
const paperId = Number(route.query.paperId || route.params.id || 0)
const paperName = route.query.paperName || "未命名试卷"

const questionList = ref([])
const sections = ref([])

const sectionsContainerRef = ref(null)
const sortables = []

const canEdit = ref(false)

const sectionDialogVisible = ref(false)
const addItemDialogVisible = ref(false)

const selectedQuestion = ref(null)
const selectedSectionId = ref(null)
const selectedScore = ref(5)

const newSection = ref({
  paperId,
  title: "",
  remark: "",
  sort: 1
})

const paperTotalScore = computed(() => {
  let sum = 0
  sections.value.forEach(sec => {
    sec.items.forEach(it => {
      sum += Number(it.score || 0)
    })
  })
  return sum
})

const typeMap = {
  1: "单选",
  2: "多选",
  3: "判断",
  4: "填空",
  5: "简答"
}

// 所有已经加入试卷的 questionId，左侧判断“已加入”要用
const addedQuestionIds = computed(() => {
  const ids = []
  sections.value.forEach(section => {
    section.items.forEach(item => {
      ids.push(item.questionId)
    })
  })
  return ids
})

function isQuestionAdded(questionId) {
  return addedQuestionIds.value.includes(questionId)
}

/* ===================== 加载题库 ===================== */
async function loadQuestions() {
  const res = await pageQuestion({
    pageNumber: 1,
    pageSize: 50
  })
  questionList.value = res.data.data.records || []
}

/* ===================== 加载大题 ===================== */
async function loadSections() {
  const res = await getSectionList(paperId)

  sections.value = (res.data.data || []).map(sec => ({
    id: sec.id,
    title: sec.title,
    sort: sec.sort,
    items: []
  }))

  await loadAllSectionItems()

  await nextTick()
  initSortables()
}

/* ===================== 加载每个大题下的题目 ===================== */
async function loadAllSectionItems() {
  for (const section of sections.value) {
    const res = await getItemList(paperId, section.id)

    section.items = (res.data.data || []).map(item => ({
      id: item.id,
      questionId: item.questionId,
      stem: item.stem,
      score: item.score
    }))
  }
}

function destroySortables() {
  sortables.forEach(s => {
    try {
      s.destroy()
    } catch (e) {
    }
  })
  sortables.length = 0
}

function initSortables() {
  if (!canEdit.value) {
    return
  }
  destroySortables()

  // 1) 大题排序
  if (sectionsContainerRef.value) {
    const s = Sortable.create(sectionsContainerRef.value, {
      animation: 150,
      handle: '.section-title-row',
      onEnd: async () => {
        // 重新根据 DOM 顺序排列 sections
        const ids = Array.from(sectionsContainerRef.value.querySelectorAll('.section-box'))
          .map(el => Number(el.dataset.id))
        const newSections = []
        ids.forEach(id => {
          const found = sections.value.find(x => x.id === id)
          if (found) newSections.push(found)
        })
        sections.value = newSections

        const payload = sections.value.map((sec, index) => {
          sec.sort = index + 1
          return { id: sec.id, sort: sec.sort }
        })
        await updateSectionSorts(payload)
        ElMessage.success('大题排序已保存')
      }
    })
    sortables.push(s)
  }

  // 2) 小题排序（每个 section 一个 sortable）
  const containers = document.querySelectorAll('.items-container')
  containers.forEach(container => {
    const sectionId = Number(container.dataset.sectionId)
    const s = Sortable.create(container, {
      animation: 150,
      onEnd: async () => {
        const sec = sections.value.find(x => x.id === sectionId)
        if (!sec) return
        const ids = Array.from(container.querySelectorAll('.item-box'))
          .map(el => Number(el.dataset.id))
        const newItems = []
        ids.forEach(id => {
          const found = sec.items.find(x => x.id === id)
          if (found) newItems.push(found)
        })
        sec.items = newItems

        const payload = sec.items.map((it, index) => ({
          id: it.id,
          sort: index + 1
        }))
        await updateItemSorts(payload)
        ElMessage.success('小题排序已保存')
      }
    })
    sortables.push(s)
  })
}

/* ===================== 新增大题 ===================== */
function openAddSectionDialog() {
  if (!canEdit.value) {
    ElMessage.warning('当前为只读权限，无法编辑')
    return
  }
  newSection.value = {
    paperId,
    title: "",
    remark: "",
    sort: sections.value.length + 1
  }
  sectionDialogVisible.value = true
}

async function addSection() {
  if (!canEdit.value) {
    ElMessage.warning('当前为只读权限，无法编辑')
    return
  }
  if (!newSection.value.title) {
    ElMessage.warning("请输入大题名称")
    return
  }

  await apiAddSection(newSection.value)

  sectionDialogVisible.value = false
  await loadSections()
  ElMessage.success("大题创建成功")
}

/* ===================== 打开“加入大题”弹窗 ===================== */
function openAddItemDialog(question) {
  if (!canEdit.value) {
    ElMessage.warning('当前为只读权限，无法编辑')
    return
  }
  if (sections.value.length === 0) {
    ElMessage.warning("请先新增大题")
    return
  }

  selectedQuestion.value = question
  selectedSectionId.value = sections.value[0].id
  selectedScore.value = question.score || 5
  addItemDialogVisible.value = true
}

/* ===================== 确认加入题目 ===================== */
async function confirmAddItem() {
  if (!canEdit.value) {
    ElMessage.warning('当前为只读权限，无法编辑')
    return
  }
  if (!selectedQuestion.value) {
    ElMessage.warning("未选择题目")
    return
  }

  if (!selectedSectionId.value) {
    ElMessage.warning("请选择大题")
    return
  }

  await addItem({
    paperId,
    sectionId: selectedSectionId.value,
    questionId: selectedQuestion.value.id,
    score: selectedScore.value
  })

  addItemDialogVisible.value = false
  await loadSections()
  ElMessage.success("添加成功")
}

/* ===================== 删除题目 ===================== */
async function handleDeleteItem(itemId) {
  if (!canEdit.value) {
    ElMessage.warning('当前为只读权限，无法编辑')
    return
  }
  await ElMessageBox.confirm("确认删除该题目吗？", "提示")
  await deleteItem(itemId)
  await loadSections()
  ElMessage.success("删除成功")
}

onBeforeUnmount(() => {
  destroySortables()
})

/* ===================== 初始化 ===================== */
onMounted(async () => {
  if (!paperId) {
    ElMessage.warning("请先从试卷列表创建/选择试卷")
    return
  }

  try {
    const res = await canEditPaper(paperId)
    canEdit.value = !!res.data.data
  } catch (e) {
    canEdit.value = false
  }

  await loadQuestions()
  await loadSections()
})
</script>

<style scoped>
.editor-page {
  padding: 20px;
}

.page-title {
  margin-bottom: 16px;
}

.paper-info {
  color: rgba(255, 255, 255, 0.62);
  font-size: 14px;
  margin-top: 4px;
}

.editor-container {
  display: flex;
  gap: 20px;
}

.left-panel,
.right-panel {
  flex: 1;
  background: rgba(12, 16, 30, 0.55);
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  min-height: 680px;
  backdrop-filter: blur(16px);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.paper-total {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.62);
}

.section-box {
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  padding: 14px;
  margin-bottom: 16px;
}

.section-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-meta {
  color: rgba(255, 255, 255, 0.55);
  font-size: 13px;
}

.item-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.14);
}

.item-box:last-child {
  border-bottom: none;
}

.item-left {
  flex: 1;
  margin-right: 12px;
}

.empty-box,
.section-empty {
  color: rgba(255, 255, 255, 0.55);
  padding: 20px 0;
}

.selected-question-preview {
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.6;
}
</style>