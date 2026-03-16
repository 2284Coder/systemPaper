import request from '../utils/request'

export function listCollaborators(paperId) {
  return request.get('/api/papers/collaborators/list', { params: { paperId } })
}

export function addCollaborator(data) {
  return request.post('/api/papers/collaborators/add', data)
}

export function deleteCollaborator(id) {
  return request.delete(`/api/papers/collaborators/delete/${id}`)
}
