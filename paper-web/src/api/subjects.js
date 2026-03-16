import request from '../utils/request'

export function listSubjects() {
    return request.get('/api/subjects/list')
}

export function updateSubject(id, data) {
    return request.put(`/api/subjects/update/${id}`, data)
}

export function addSubject(data) {
  return request.post('/api/subjects/add', data)
}

export function deleteSubject(id) {
  return request.delete(`/api/subjects/delete/${id}`)
}