import { Block, BlockTitle, Card, CardContent, Link, Navbar, Page } from 'framework7-react'
import AppHeader from '../components/layout/AppHeader'
import ConnectionStatus from '../components/supabase/ConnectionStatus'
import MetricTile from '../components/workflow/MetricTile'
import StatusPill from '../components/workflow/StatusPill'
import { getWorkflowMetrics, statusLabelMap } from '../domain/workflow'
import { useWorkflow } from '../features/workflow/workflow-context'

const workflowSteps = [
  {
    key: 'ready_to_send',
    title: 'Ready to Send',
    note: 'Admin logs the package into the US warehouse with its core dimensions and owner.',
  },
  {
    key: 'pending_invoice_review',
    title: 'Pending Invoice Review',
    note: 'Client uploads an invoice and the package waits for review before shipping can happen.',
  },
  {
    key: 'invoice_approved',
    title: 'Invoice Approved',
    note: 'The invoice is valid and the package can move into the shipment request stage.',
  },
  {
    key: 'ship_requested',
    title: 'Ship Requested',
    note: 'The client groups approved packages into a shipment request for Aruba transfer.',
  },
  {
    key: 'shipped',
    title: 'Shipped',
    note: 'The request is processed with the shipping partner and the packages leave the US warehouse.',
  },
  {
    key: 'ready_for_pickup',
    title: 'Ready for Pickup',
    note: 'The package arrives in Aruba and is ready for customer pickup at the warehouse.',
  },
  {
    key: 'delivered',
    title: 'Delivered',
    note: 'The package is delivered directly to the customer address.',
  },
]

export default function HomePage() {
  const { state } = useWorkflow()
  const metrics = getWorkflowMetrics(state)

  return (
    <Page name="home" className="app-page">
      <Navbar title="Ship2Aruba" />
      <AppHeader />

      <Block className="hero-panel">
        <div className="hero-copy">
          <div className="eyebrow">Workflow overview</div>
          <h1>Package movement, invoice review, and shipment control in one system.</h1>
          <p>
            This MVP is built around the exact lifecycle you described: package intake, invoice
            approval, ship request creation, and final delivery or pickup in Aruba.
          </p>
          <div className="hero-actions">
            <Link href="/admin/" className="primary-action">
              Open admin portal
            </Link>
            <Link href="/client/" className="secondary-action">
              Open client portal
            </Link>
          </div>
        </div>

        <div className="hero-panel-side">
          <Card className="glass-card summary-card">
            <CardContent>
              <div className="summary-head">
                <span>System snapshot</span>
                <StatusPill status="invoice_approved" kind="package" />
              </div>
              <div className="summary-grid">
                <MetricTile label="Packages ready" value={metrics.readyToSend} />
                <MetricTile label="Invoice review queue" value={metrics.pendingInvoiceReview} />
                <MetricTile label="Approved invoices" value={metrics.invoiceApproved} />
                <MetricTile label="Open ship requests" value={metrics.openShipRequests} />
              </div>
            </CardContent>
          </Card>
        </div>
      </Block>

      <Block className="content-grid">
        <Card className="section-card">
          <CardContent>
            <BlockTitle>Current package flow</BlockTitle>
            <div className="workflow-list">
              {workflowSteps.map((step, index) => (
                <div key={step.key} className="workflow-step">
                  <div className="workflow-step-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="workflow-step-body">
                    <h3>{step.title}</h3>
                    <p>{step.note}</p>
                  </div>
                  <div className="workflow-step-pill">
                    <StatusPill status={step.key as keyof typeof statusLabelMap} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="section-card">
          <CardContent>
            <BlockTitle>Implementation snapshot</BlockTitle>
            <ul className="detail-list">
              <li>Shared workflow store powers admin and client screens.</li>
              <li>Status transitions are validated before state changes are applied.</li>
              <li>The UI is split into overview, admin, client, and workflow pages.</li>
              <li>Supabase readiness remains visible as a backend health check.</li>
            </ul>
          </CardContent>
        </Card>
      </Block>

      <Block>
        <BlockTitle>Backend readiness</BlockTitle>
        <ConnectionStatus />
      </Block>
    </Page>
  )
}
