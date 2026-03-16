// pinia 用户仓库-存token
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
    state: () => ({
        token: localStorage.getItem('TOKEN') || '',
        user: null
    }),
    actions: {
        setToken(token) {
            this.token = token
            localStorage.setItem('TOKEN', token)
        },
        logout() {
            this.token = ''
            this.user = null    
            localStorage.removeItem('TOKEN')
        }
    }
})