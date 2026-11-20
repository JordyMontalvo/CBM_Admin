import Vue from 'vue'
import Router from 'vue-router'
import { hasActiveSession, enforceAdminSession } from './utils/session'

import Login        from './views/Login.vue'
import Sucursal     from './views/Sucursal.vue'
import Logout       from './views/Logout.vue'
import Dashboard    from './views/Dashboard.vue'
import Users        from './views/Users.vue'
import Affiliations from './views/Affiliations.vue'
import Collects     from './views/Collects.vue'
import OfficeCollects     from './views/OfficeCollects.vue'
import Activations  from './views/Activations.vue'
// import Promos       from './views/Promos.vue'
import Banner       from './views/Banner.vue'
import Tree         from './views/Tree.vue'
import Stock        from './views/Stock.vue'
import Offices      from './views/Offices.vue'
import Operations   from './views/Operations.vue'
import Pay          from './views/Pay.vue'
import Wallet       from './views/Wallet.vue'
import Products     from './views/Products.vue'
import StorePromotions from './views/StorePromotions.vue'
import Kadex        from './views/Kadex.vue'
import Closed       from './views/Closed.vue'
import Transactions from './views/Transactions.vue'
import Backups from './views/Backups.vue'
import ChangePassword from './views/ChangePassword.vue'

// import Reports      from './views/Reports.vue'

Vue.use(Router)

const routes = [
  {
    path: '*',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    component: Login,
    meta: { requiresNoAuth: true }
  },
  {
    path: '/dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/sucursal',
    component: Sucursal,
    meta: { requiresNoAuth: true }
  },
  {
    path: '/logout',
    component: Logout
  },
  {
    path: '/users/:filter',
    component: Users,
    meta: { requiresAuth: true }
  },
  {
    path: '/affiliations/:filter',
    component: Affiliations,
    meta: { requiresAuth: true }
  },
  {
    path: '/collects/:filter',
    component: Collects,
    meta: { requiresAuth: true }
  },
  {
    path: '/office-collects/:filter',
    component: OfficeCollects,
    meta: { requiresAuth: true }
  },
  {
    path: '/activations/:filter',
    component: Activations,
    meta: { requiresAuth: true }
  },
  {
    path: '/promotions',
    component: StorePromotions,
    meta: { requiresAuth: true }
  },
  {
    path: '/banner',
    component: Banner,
    meta: { requiresAuth: true }
  },
  {
    path: '/tree',
    component: Tree,
    meta: { requiresAuth: true }
  },
  {
    path: '/stock',
    component: Stock,
    meta: { requiresAuth: true }
  },
  {
    path: '/offices',
    component: Offices,
    meta: { requiresAuth: true }
  },

  {
    path: '/operations/:filter',
    component: Operations,
    meta: { requiresAuth: true }
  },
  {
    path: '/pay',
    component: Pay,
    meta: { requiresAuth: true }
  },
  {
    path: '/wallet',
    component: Wallet,
    meta: { requiresAuth: true }
  },
  {
    path: '/products',
    component: Products,
    meta: { requiresAuth: true }
  },
  {
    path: '/kadex',
    component: Kadex,
    meta: { requiresAuth: true }
  },
  {
    path: '/closed',
    component: Closed,
    meta: { requiresAuth: true }
  },
  {
    path: '/transactions',
    component: Transactions,
    meta: { requiresAuth: true }
  },
  // {
  //   path: '/reports',
  //   component: Reports,
  //   meta: { requiresAuth: true }
  // },
  {
    path: '/backups',
    name: 'Backups',
    component: Backups,
    meta: { requiresAuth: true }
  },
  {
    path: '/change-password',
    component: ChangePassword,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
]

const router = new Router({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
})

router.beforeEach((to, from, next) => {

  const requiresNoAuth = to.matched.some(record => record.meta.requiresNoAuth)
  const requiresAuth   = to.matched.some(record => record.meta.requiresAuth)
  const requiresAdmin  = to.matched.some(record => record.meta.requiresAdmin)

  const session = localStorage.getItem('session')

  if (requiresNoAuth && hasActiveSession()) { next({ path: '/dashboard' }) }
  if (requiresAuth && !hasActiveSession()) { next({ path: '/login' }) }
  if (requiresAuth) { enforceAdminSession() }
  if (requiresAdmin && session) {
    try {
      const account = JSON.parse(session)
      if (!account || account.type !== 'admin') return next({ path: '/dashboard' })
    } catch (e) {
      return next({ path: '/login' })
    }
  }

  next()
})

export default router
