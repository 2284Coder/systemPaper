import request from "../utils/request"

export function pagePapers(data) {
  return request({
    url: "/api/papers/page",
    method: "post",
    data
  })
}

export function createPaper(data) {
  return request({
    url: "/api/papers/add",
    method: "post",
    data
  })
}

export function updatePaper(data) {
  return request({
    url: "/api/papers/update",
    method: "put",
    data
  })
}

export function deletePaper(id) {
  return request({
    url: `/api/papers/delete/${id}`,
    method: "delete"
  })
}

export function canEditPaper(paperId) {
  return request.get('/api/papers/perm', { params: { paperId } })
}

// 新增大题
export function addSection(data) {
  return request({
    url: "/api/sections/add",
    method: "post",
    data
  })
}

// 查询某张试卷的大题列表
export function getSectionList(paperId) {
  return request.get("/api/sections/list", {
    params: { paperId }
  })
}

// 批量更新大题排序
export function updateSectionSorts(data) {
  return request({
    url: "/api/sections/sort",
    method: "post",
    data
  })
}

// 新增题目到大题
export function addItem(data) {
  return request({
    url: "/api/paper/item/add",
    method: "post",
    data
  })
}

// 查询某个大题下的题目
export function getItemList(paperId, sectionId) {
  return request.get("/api/paper/item/list", {
    params: { paperId, sectionId }
  })
}

// 批量更新小题排序
export function updateItemSorts(data) {
  return request({
    url: "/api/paper/item/sort",
    method: "post",
    data
  })
}

// 删除大题中的题目
export function deleteItem(id) {
  return request({
    url: `/api/paper/item/delete/${id}`,
    method: "delete"
  })
}