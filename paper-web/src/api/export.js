import request from '../utils/request'

export function exportWord(paperId, version) {
  return request.get('/api/papers/export/word', {
    params: { paperId, version },
    responseType: 'blob'
  })
}

export function exportPdf(paperId, version) {
  return request.get('/api/papers/export/pdf', {
    params: { paperId, version },
    responseType: 'blob'
  })
}
