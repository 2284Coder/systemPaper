import request from '../utils/request'

// 按学科查询章节
export function listChapters(subjectId) {
  return request.get('/api/chapters/list', { params: { subjectId } })
}

// 新增章节
export function addChapter(data) {
  return request.post('/api/chapters/add', data)
}

// 更新章节
export function updateChapter(id, data) {
  return request.put(`/api/chapters/update/${id}`, data)
}

// 删除章节
export function deleteChapter(id) {
  return request.delete(`/api/chapters/delete/${id}`)
}