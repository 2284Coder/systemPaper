import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Home from '../views/Home.vue'
import Layout from '../views/Layout.vue'
import { useUserStore } from '../stores/user'
import SubjectList from '../views/SubjectList.vue'
import ChapterList from '../views/ChapterList.vue'
import QuestionList from '../views/QuestionList.vue'
import PaperList from '../views/PaperList.vue'
import PaperReview from '../views/PaperReview.vue'
import { meApi } from '../api/auth'

const routes = [
    { path: '/login', component: Login },
    { path: '/',
      component: Layout,
      children: [
        { path: '', component: Home },
        { path: 'subjects', component: SubjectList },
        { path: 'chapters', component: ChapterList },
        { path: 'questions', component: QuestionList},
        { path: 'paper', component: PaperList },
        { path: 'paper/editor', component: () => import('../views/PaperEditor.vue') },
        { path: 'paper/review', component: PaperReview },
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫：没登录不让进系统
router.beforeEach(async (to) => {
    const userStore = useUserStore()

    if (to.path === '/login') {
        if (!userStore.token) {
            return true
        }
        if (!userStore.user) {
            try {
                const me = await meApi()
                if (me.data?.code === 0) {
                    userStore.user = me.data.data
                    return '/'
                }
                userStore.logout()
                return true
            } catch (e) {
                userStore.logout()
                return true
            }
        }
        return '/'
    }

    if (!userStore.token) {
        return { path: '/login', query: { redirect: to.fullPath } }
    }

    if (!userStore.user) {
        try {
            const me = await meApi()
            if (me.data?.code === 0) {
                userStore.user = me.data.data
            } else {
                userStore.logout()
                return { path: '/login', query: { redirect: to.fullPath } }
            }
        } catch (e) {
            userStore.logout()
            return { path: '/login', query: { redirect: to.fullPath } }
        }
    }

    return true
})

export default router
