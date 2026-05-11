import { Block, BlockTitle, Card, CardContent, Navbar, Page } from 'framework7-react'
import AppHeader from '../components/layout/AppHeader'
import StatusPill from '../components/workflow/StatusPill'
import { getWorkflowMetrics, statusLabelMap } from '../domain/workflow'
import { useWorkflow } from '../features/workflow/workflow-context'

const lifecycle = [
  {
    id: 'ready_to_send',
    title: 'Package Arrives',
    body: 'Admin logs the incoming package into the warehouse with dimensions, weight, contents, and the client assignment.',
  },
  {
    id: 'pending_invoice_review',
    title: 'Client Uploads Invoice',
    body: 'The client uploads a PDF or image invoice. The package pauses while the admin verifies the document.',
  },
  {
    id: 'invoice_approved',
    title: 'Admin Reviews Invoice',
    body: 'The admin approves the invoice or flags it for revision. Approved packages become eligible for shipment requests.',
  },
  {
    id: 'ship_requested',
    title: 'Client Creates Ship Request',
    body: 'The client groups approved packages into one request and submits them for shipment to Aruba.',
  },
  {
    id: 'shipped',
    title: 'Admin Processes Request',
    body: 'The admin processes the request with the shipping partner and the package moves into transit.',
  },
  {
    id: 'ready_for_pickup',
    title: 'Package Arrives in Aruba',
    body: 'The admin marks the package as ready for pickup once it reaches the Aruba warehouse.',
  },
  {
    id: 'delivered',
    title: 'Delivered',
    body: 'If the package is delivered directly to the customer address, the workflow ends here.',
  },
]

const modelHints = [
  {
    entity: 'Client',
    details: 'Name, email, unique account number, suite number, and login identity.',
  },
  {
    entity: 'Package',
    details: 'Tracking number, dimensions, weight, description, client, invoice, and live status.',
  },
  {
    entity: 'Invoice',
    details: 'Uploaded file, review status, upload timestamp, and admin note when relevant.',
  },
  {
    entity: 'Ship Request',
    details: 'Linked client, grouped packages, submission time, and processing state.',
  },
  {
    entity: 'Status History',
    details: 'Audit trail of every transition with who changed it and what note was attached.',
  },
]

export default function WorkflowPage() {
  const { state } = useWorkflow()
  const metrics = getWorkflowMetrics(state)

  return (
    <Page name="workflow" className="app-page">
      <Navbar title="Workflow Map" />
      <AppHeader />

      <Block className="portal-head">
        <div>
          <div className="eyebrow">Workflow map</div>
          <h1>The data model and status rules that keep the system honest.</h1>
          <p>
            This page documents the lifecycle and the structural rules behind the MVP so the UI and
            the database can evolve without drifting apart.
          </p>
        </div>
      </Block>

      <Block className="metric-grid">
        <Card className="metric-card">
          <CardContent>
            <div className="metric-value">{metrics.clients}</div>
            <div className="metric-label">Clients</div>
          </CardContent>
        </Card>
        <Card className="metric-card">
          <CardContent>
            <div className="metric-value">{metrics.pendingInvoiceReview}</div>
            <div className="metric-label">Pending invoice reviews</div>
          </CardContent>
        </Card>
        <Card className="metric-card">
          <CardContent>
            <div className="metric-value">{metrics.shipRequested}</div>
            <div className="metric-label">Ship requested packages</div>
          </CardContent>
        </Card>
        <Card className="metric-card">
          <CardContent>
            <div className="metric-value">{metrics.shipped}</div>
            <div className="metric-label">Shipped packages</div>
          </CardContent>
        </Card>
      </Block>

      <Block className="content-grid">
        <Card className="section-card">
          <CardContent>
            <BlockTitle>Core lifecycle</BlockTitle>
            <div className="workflow-list">
              {lifecycle.map((step, index) => (
                <div key={step.id} className="workflow-step">
                  <div className="workflow-step-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="workflow-step-body">
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                  <div className="workflow-step-pill">
                    <StatusPill status={step.id as keyof typeof statusLabelMap} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="section-card">
          <CardContent>
            <BlockTitle>Rules that must hold</BlockTitle>
            <ul className="detail-list">
              <li>A package cannot enter ship request flow until its invoice is approved.</li>
              <li>The admin can flag invoices as needs review before shipment is allowed.</li>
              <li>Ship requests belong to one client and can include multiple packages.</li>
              <li>Package history should record every major change for auditability.</li>
              <li>Final delivery should resolve to either pickup or direct delivery.</li>
            </ul>
          </CardContent>
        </Card>
      </Block>

      <Block className="content-grid">
        <Card className="section-card">
          <CardContent>
            <BlockTitle>Data model hints</BlockTitle>
            <div className="data-model-list">
              {modelHints.map((hint) => (
                <div key={hint.entity} className="data-model-row">
                  <strong>{hint.entity}</strong>
                  <p>{hint.details}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="section-card">
          <CardContent>
            <BlockTitle>Current system note</BlockTitle>
            <p className="body-copy">
              The frontend now contains the workflow structure, but the Supabase layer still needs
              the full package, invoice, request, and history tables before this becomes production
              ready. The current data lives in a shared reducer so the UI behavior can be refined
              immediately.
            </p>
          </CardContent>
        </Card>
      </Block>
    </Page>
  )
}
