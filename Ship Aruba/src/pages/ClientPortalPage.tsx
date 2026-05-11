import { useMemo, useState, type FormEvent } from 'react'
import { Block, BlockTitle, Button, Card, CardContent, Navbar, Page } from 'framework7-react'
import AppHeader from '../components/layout/AppHeader'
import MetricTile from '../components/workflow/MetricTile'
import StatusPill from '../components/workflow/StatusPill'
import {
  canUploadInvoice,
  getClientPackagesByStatus,
  getInvoiceApprovedPackages,
  getPackagesForClient,
  type PackageRecord,
} from '../domain/workflow'
import { useWorkflow } from '../features/workflow/workflow-context'

function formatTimestamp(value?: string) {
  if (!value) {
    return '—'
  }

  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatDimensions(pkg: PackageRecord) {
  return `${pkg.width} × ${pkg.height} × ${pkg.length} ${pkg.weightUnit}`
}

export default function ClientPortalPage() {
  const { state, switchClient, uploadInvoice, createShipRequest } = useWorkflow()
  const client = state.clients.find((entry) => entry.id === state.currentClientId) ?? state.clients[0]
  const clientPackages = getPackagesForClient(state, state.currentClientId)
  const groupedPackages = getClientPackagesByStatus(state, state.currentClientId)
  const approvedPackages = getInvoiceApprovedPackages(state, state.currentClientId)

  const metrics = useMemo(() => {
    return {
      readyToSend: groupedPackages.ready_to_send.length,
      pendingInvoiceReview: groupedPackages.pending_invoice_review.length,
      invoiceApproved: groupedPackages.invoice_approved.length,
      shipRequested: groupedPackages.ship_requested.length,
      shipped: groupedPackages.shipped.length,
      readyForPickup: groupedPackages.ready_for_pickup.length,
      delivered: groupedPackages.delivered.length,
    }
  }, [groupedPackages])

  const [formError, setFormError] = useState('')
  const [uploadTarget, setUploadTarget] = useState(clientPackages.find(canUploadInvoice)?.id ?? '')
  const [invoiceFileName, setInvoiceFileName] = useState('')
  const [shipSelection, setShipSelection] = useState<string[]>([])

  const activePackages = clientPackages.filter(
    (pkg) =>
      pkg.status === 'ready_to_send' ||
      pkg.status === 'needs_review' ||
      pkg.status === 'pending_invoice_review' ||
      pkg.status === 'invoice_approved' ||
      pkg.status === 'ship_requested' ||
      pkg.status === 'shipped' ||
      pkg.status === 'ready_for_pickup' ||
      pkg.status === 'delivered',
  )

  const resolvedUploadTarget =
    clientPackages.some((pkg) => pkg.id === uploadTarget && canUploadInvoice(pkg))
      ? uploadTarget
      : clientPackages.find(canUploadInvoice)?.id ?? ''

  const resolvedShipSelection = shipSelection.filter((packageId) =>
    approvedPackages.some((pkg) => pkg.id === packageId),
  )

  const handleInvoiceUpload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    try {
      if (!uploadTarget) {
        throw new Error('Choose a package first.')
      }

      if (!invoiceFileName) {
        throw new Error('Select an invoice file.')
      }

      uploadInvoice(resolvedUploadTarget, invoiceFileName)
      setInvoiceFileName('')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to upload invoice.')
    }
  }

  const handleShipRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    try {
      createShipRequest(resolvedShipSelection)
      setShipSelection([])
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create request.')
    }
  }

  return (
    <Page name="client" className="app-page">
      <Navbar title="Client Portal" />
      <AppHeader />

      <Block className="portal-head">
        <div>
          <div className="eyebrow">Client portal</div>
          <h1>Track your packages, upload invoices, and create ship requests.</h1>
          <p>
            This view mirrors how a real client would work through the Ship2Aruba lifecycle. You
            can switch between test clients to see different packages and statuses.
          </p>
        </div>
      </Block>

      <Block className="toolbar">
        <label className="field">
          <span>Active client</span>
          <select value={client?.id} onChange={(event) => switchClient(event.target.value)}>
            {state.clients.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.companyName}
              </option>
            ))}
          </select>
        </label>
        <div className="portal-profile">
          <strong>{client?.companyName}</strong>
          <span>
            {client?.contactName} · {client?.accountNumber}
          </span>
        </div>
      </Block>

      <Block className="metric-grid">
        <MetricTile label="Ready to send" value={metrics.readyToSend} />
        <MetricTile label="Awaiting invoice review" value={metrics.pendingInvoiceReview} />
        <MetricTile label="Approved for shipment" value={metrics.invoiceApproved} />
        <MetricTile label="Delivered / pickup" value={metrics.readyForPickup + metrics.delivered} />
      </Block>

      <Block className="content-grid">
        <Card className="section-card">
          <CardContent>
            <BlockTitle>Upload invoice</BlockTitle>
            <form className="form-grid" onSubmit={handleInvoiceUpload}>
              <label className="field">
                <span>Package</span>
                <select
                  value={resolvedUploadTarget}
                  onChange={(event) => setUploadTarget(event.target.value)}
                >
                  <option value="">Choose a package</option>
                  {clientPackages
                    .filter(canUploadInvoice)
                    .map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.trackingNumber} · {pkg.description}
                      </option>
                    ))}
                </select>
              </label>
              <label className="field">
                <span>Invoice file</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    setInvoiceFileName(file?.name ?? '')
                  }}
                />
              </label>
              <div className="helper-text">
                The uploaded file can be a PDF or an image. The package will move to Pending Invoice
                Review once submitted.
              </div>
              {formError ? <div className="form-error">{formError}</div> : null}
              <div className="button-row">
                <Button fill type="submit">
                  Upload invoice
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="section-card">
          <CardContent>
            <BlockTitle>Create ship request</BlockTitle>
            <form className="form-grid" onSubmit={handleShipRequest}>
              <div className="helper-text">
                Pick any packages with approved invoices. You can group multiple packages into one
                request as long as they belong to the same client.
              </div>
              <div className="selection-list">
                {approvedPackages.length ? (
                  approvedPackages.map((pkg) => {
                    const checked = resolvedShipSelection.includes(pkg.id)
                    return (
                      <label key={pkg.id} className="selection-row">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(event) => {
                            setShipSelection((current) =>
                              event.target.checked
                                ? [...current, pkg.id]
                                : current.filter((entry) => entry !== pkg.id),
                            )
                          }}
                        />
                        <span className="selection-copy">
                          <strong>{pkg.trackingNumber}</strong>
                          <span>
                            {pkg.description} · {formatDimensions(pkg)}
                          </span>
                        </span>
                        <StatusPill status={pkg.status} />
                      </label>
                    )
                  })
                ) : (
                  <div className="empty-state">
                    No packages are approved for shipping yet.
                  </div>
                )}
              </div>
              {formError ? <div className="form-error">{formError}</div> : null}
              <div className="button-row">
                <Button fill type="submit" disabled={!approvedPackages.length}>
                  Submit ship request
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </Block>

      <Block className="content-grid">
        <Card className="section-card">
          <CardContent>
            <BlockTitle>My packages</BlockTitle>
            <div className="stacked-list">
              {clientPackages.length ? (
                clientPackages.map((pkg) => (
                  <div key={pkg.id} className="list-row">
                    <div className="list-row-main">
                      <div className="row-title">
                        <strong>{pkg.trackingNumber}</strong>
                        <StatusPill status={pkg.status} />
                      </div>
                      <p>{pkg.description}</p>
                      <p className="subtle-text">
                        {pkg.contents} · {formatDimensions(pkg)} · {pkg.weight} {pkg.weightUnit}
                      </p>
                    </div>
                    <div className="row-actions">
                      <p className="subtle-text">Invoice: {pkg.invoice.fileName ?? 'Not uploaded'}</p>
                      <p className="subtle-text">Updated: {formatTimestamp(pkg.statusHistory[0]?.at)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">No packages are assigned to this client yet.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="section-card">
          <CardContent>
            <BlockTitle>Shipment status</BlockTitle>
            <div className="stacked-list">
              {activePackages.filter((pkg) => pkg.status === 'shipped' || pkg.status === 'ready_for_pickup' || pkg.status === 'delivered').length ? (
                activePackages
                  .filter(
                    (pkg) =>
                      pkg.status === 'shipped' ||
                      pkg.status === 'ready_for_pickup' ||
                      pkg.status === 'delivered',
                  )
                  .map((pkg) => (
                    <div key={pkg.id} className="list-row">
                      <div className="list-row-main">
                        <div className="row-title">
                          <strong>{pkg.trackingNumber}</strong>
                          <StatusPill status={pkg.status} />
                        </div>
                        <p>{pkg.description}</p>
                      </div>
                      <div className="row-actions">
                        <p className="subtle-text">Location: {pkg.currentLocation}</p>
                        <p className="subtle-text">Invoice: {pkg.invoice.status}</p>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="empty-state">
                  Shipment progress will appear here after the admin processes your request.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </Block>

      <Block>
        <BlockTitle>Status log</BlockTitle>
        <div className="detail-grid">
          {clientPackages.map((pkg) => (
            <Card key={pkg.id} className="mini-card">
              <CardContent>
                <div className="mini-card-title">{pkg.trackingNumber}</div>
                <div className="subtle-text">{pkg.statusHistory[0]?.title ?? 'No history yet'}</div>
                <div className="mini-card-meta">{pkg.statusHistory[0]?.note ?? 'Ready for the next step.'}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Block>
    </Page>
  )
}
