import HomePage from './pages/HomePage'
import AdminPortalPage from './pages/AdminPortalPage'
import ClientPortalPage from './pages/ClientPortalPage'
import WorkflowPage from './pages/WorkflowPage'

const routes = [
  {
    path: '/',
    component: HomePage,
  },
  {
    path: '/admin/',
    component: AdminPortalPage,
  },
  {
    path: '/client/',
    component: ClientPortalPage,
  },
  {
    path: '/workflow/',
    component: WorkflowPage,
  },
]

export default routes
