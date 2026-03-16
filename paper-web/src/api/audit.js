import request from '../utils/request'

export function submitAudit(data) {
  return request.post('/api/papers/audit/submit', data)
}

export function approveAudit(data) {
  return request.post('/api/papers/audit/approve', data)
}

export function rejectAudit(data) {
  return request.post('/api/papers/audit/reject', data)
}

export function listAuditLogs(paperId) {
  return request.get('/api/papers/audit/logs', { params: { paperId } })
}
