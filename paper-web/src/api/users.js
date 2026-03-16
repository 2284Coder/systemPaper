import request from '../utils/request'

export function listUsers(keyword) {
  return request.get('/api/users/list', { params: { keyword } })
}
