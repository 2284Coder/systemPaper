import request from '../utils/request'

export function loginApi(data) {
    return request.post('/api/auth/login', data)
}

export function meApi() {
    return request.get('/api/auth/me')
}