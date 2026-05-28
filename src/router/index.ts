import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { tab: 'feed', title: 'Feed' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { guest: true, title: '登录' },
    },
    {
      path: '/shops',
      name: 'shop-list',
      component: () => import('@/views/ShopListView.vue'),
      meta: { tab: 'explore', title: '发现' },
    },
    {
      path: '/shops/:id',
      name: 'shop-detail',
      component: () => import('@/views/ShopDetailView.vue'),
      meta: { title: '店铺详情' },
    },
    {
      path: '/shops/:shopId/vouchers',
      name: 'voucher-list',
      component: () => import('@/views/VoucherListView.vue'),
      meta: { title: '优惠券' },
    },
    {
      path: '/blogs/:id',
      name: 'blog-detail',
      component: () => import('@/views/BlogDetailView.vue'),
      meta: { requiresAuth: true, title: '点评详情' },
    },
    {
      path: '/publish/:shopId',
      name: 'publish-blog',
      component: () => import('@/views/PublishBlogView.vue'),
      meta: { requiresAuth: true, title: '写点评' },
    },
    {
      path: '/likes',
      name: 'my-likes',
      component: () => import('@/views/MyLikesView.vue'),
      meta: { requiresAuth: true, title: '我的点赞' },
    },
    {
      path: '/favorites',
      name: 'my-favorites',
      component: () => import('@/views/MyFavoritesView.vue'),
      meta: { requiresAuth: true, title: '我的收藏' },
    },
    {
      path: '/agent',
      name: 'agent-chat',
      component: () => import('@/views/AgentChatView.vue'),
      meta: { tab: 'ai', title: 'AI 助手' },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/AdminView.vue'),
      meta: { title: '店铺管理' },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true, tab: 'me', title: '我的' },
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guest && authStore.isLoggedIn) {
    return { name: 'home' }
  }
})

export default router
