import { Link } from 'framework7-react'
import { useWorkflow } from '../../features/workflow/workflow-context'

const navItems = [
  { href: '/', label: 'Overview' },
  { href: '/admin/', label: 'Admin portal' },
  { href: '/client/', label: 'Client portal' },
  { href: '/workflow/', label: 'Workflow map' },
]

export default function AppHeader() {
  const { state, switchRole } = useWorkflow()

  return (
    <header className="app-header">
      <div className="app-brand">
        <div className="app-brand-mark">2A</div>
        <div>
          <div className="app-brand-name">Ship2Aruba</div>
          <div className="app-brand-subtitle">Package intake and shipment workflow</div>
        </div>
      </div>

      <nav className="app-nav" aria-label="Primary">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} className="app-nav-link">
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="app-header-actions">
        <div className="role-toggle" role="group" aria-label="Portal mode">
          <button
            type="button"
            className={state.role === 'admin' ? 'role-toggle-button active' : 'role-toggle-button'}
            onClick={() => switchRole('admin')}
          >
            Admin
          </button>
          <button
            type="button"
            className={state.role === 'client' ? 'role-toggle-button active' : 'role-toggle-button'}
            onClick={() => switchRole('client')}
          >
            Client
          </button>
        </div>
      </div>
    </header>
  )
}
