import { useState, type FormEvent } from 'react'
import { Block, BlockTitle, Button, Card, CardContent, Navbar, Page } from 'framework7-react'
import AppHeader from '../components/layout/AppHeader'
import MetricTile from '../components/workflow/MetricTile'
import StatusPill from '../components/workflow/StatusPill'
import {
  getClientById,
  getPackagesNeedingInvoiceReview,
  getShipRequestsForAdmin,
  getWorkflowMetrics,
  type PackageRecord,
} from '../domain/workflow'
import { useWorkflow } from '../features/workflow/workflow-context'

function formatDimensions(pkg: PackageRecord) {
  return `${pkg.width} × ${pkg.height} × ${pkg.length} ${pkg.weightUnit}`
}

function formatTimestamp(value?: string) {
  if (!value) {
    return '—'
  }

  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function AdminPortalPage() {
  const { state, addPackage, reviewInvoice, processShipRequest, finalizePackage } = useWorkflow()
  const metrics = getWorkflowMetrics(state)
  const invoiceQueue = getPackagesNeedingInvoiceReview(state)
  const shipRequests = getShipRequestsForAdmin(state)

  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'tracking' | 'status'>('recent')
  const [formError, setFormError] = useState('')
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({})
  const [intake, setIntake] = useState({
    clientId: state.clients[0]?.id ?? '',
    trackingNumber: '',
    description: '',
    contents: '',
    width: '',
    height: '',
    length: '',
    weight: '',
    weightUnit: 'kg' as 'kg' | 'lb',
  })

  const packages = state.packages
    .filter((pkg) => {
      const haystack = [
        pkg.trackingNumber,
        pkg.description,
        pkg.contents,
        getClientById(state, pkg.clientId)?.companyName,
        pkg.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return haystack.includes(search.toLowerCase())
    })
    .sort((left, right) => {
      if (sortBy === 'tracking') {
        return left.trackingNumber.localeCompare(right.trackingNumber)
      }

      if (sortBy === 'status') {
        return left.status.localeCompare(right.status)
      }

      return (
        new Date(right.statusHistory[0]?.at ?? 0).getTime() -
        new Date(left.statusHistory[0]?.at ?? 0).getTime()
      )
    })

  const handleIntakeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    try {
      addPackage({
        clientId: intake.clientId,
        trackingNumber: intake.trackingNumber,
        description: intake.description,
        contents: intake.contents,
        width: Number(intake.width),
        height: Number(intake.height),
        length: Number(intake.length),
        weight: Number(intake.weight),
        weightUnit: intake.weightUnit,
      })

      setIntake((current) => ({
        ...current,
        trackingNumber: '',
        description: '',
        contents: '',
        width: '',
        height: '',
        length: '',
        weight: '',
      }))
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to add package.')
    }
  }

  return (
    <Page name="admin" className="app-page">
      <Navbar title="Admin Portal" />
      <AppHeader />

      <Block className="portal-head">
        <div>
          <div className="eyebrow">Admin portal</div>
          <h1>Operate intake, reviews, requests, and shipment completion.</h1>
          <p>
            This screen is structured around the operational steps the admin team performs every
            day. The controls only allow the status transitions that the workflow rules permit.
          </p>
        </div>
      </Block>

      <Block className="metric-grid">
        <MetricTile label="Ready to send" value={metrics.readyToSend} />
        <MetricTile label="Pending invoice review" value={metrics.pendingInvoiceReview} />
        <MetricTile label="Open ship requests" value={metrics.openShipRequests} />
        <MetricTile label="Clients" value={metrics.clients} />
      </Block>

      <Block className="content-grid">
        <Card className="section-card">
          <CardContent>
            <BlockTitle>Package intake</BlockTitle>
            <form className="form-grid" onSubmit={handleIntakeSubmit}>
              <label className="field">
                <span>Client</span>
                <select
                  value={intake.clientId}
                  onChange={(event) => setIntake({ ...intake, clientId: event.target.value })}
                >
                  {state.clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.companyName}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Tracking number</span>
                <input
                  value={intake.trackingNumber}
                  onChange={(event) => setIntake({ ...intake, trackingNumber: event.target.value })}
                  placeholder="RBX-20481-Z"
                />
              </label>
              <label className="field">
                <span>Description</span>
                <input
                  value={intake.description}
                  onChange={(event) => setIntake({ ...intake, description: event.target.value })}
                  placeholder="Packed retail display components"
                />
              </label>
              <label className="field">
                <span>Contents</span>
                <input
                  value={intake.contents}
                  onChange={(event) => setIntake({ ...intake, contents: event.target.value })}
                  placeholder="Fragile samples"
                />
              </label>
              <div className="inline-fields">
                <label className="field">
                  <span>Width</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={intake.width}
                    onChange={(event) => setIntake({ ...intake, width: event.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Height</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={intake.height}
                    onChange={(event) => setIntake({ ...intake, height: event.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Length</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={intake.length}
                    onChange={(event) => setIntake({ ...intake, length: event.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Weight</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={intake.weight}
                    onChange={(event) => setIntake({ ...intake, weight: event.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Unit</span>
                  <select
                    value={intake.weightUnit}
                    onChange={(event) =>
                      setIntake({
                        ...intake,
                        weightUnit: event.target.value as 'kg' | 'lb',
                      })
                    }
                  >
                    <option value="kg">kg</option>
                    <option value="lb">lb</option>
                  </select>
                </label>
              </div>
              {formError ? <div className="form-error">{formError}</div> : null}
              <div className="button-row">
                <Button fill type="submit">
                  Add package
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="section-card">
          <CardContent>
            <BlockTitle>Invoice review</BlockTitle>
            <div className="stacked-list">
              {invoiceQueue.length ? (
                invoiceQueue.map((pkg) => {
                  const client = getClientById(state, pkg.clientId)
                  const note = reviewNotes[pkg.id] ?? ''

                  return (
                    <div key={pkg.id} className="list-row">
                      <div className="list-row-main">
                        <div className="row-title">
                          <strong>{pkg.trackingNumber}</strong>
                          <StatusPill status={pkg.status} />
                        </div>
                        <p>
                          {client?.companyName} · {pkg.description}
                        </p>
                        <p className="subtle-text">
                          Invoice file: {pkg.invoice.fileName ?? 'No file'} · Uploaded:{' '}
                          {formatTimestamp(pkg.invoice.uploadedAt)}
                        </p>
                      </div>
                      <div className="row-actions">
                        <textarea
                          rows={2}
                          placeholder="Admin note for approval or revision"
                          value={note}
                          onChange={(event) =>
                            setReviewNotes({ ...reviewNotes, [pkg.id]: event.target.value })
                          }
                        />
                        <div className="button-row">
                          <Button
                            fill
                            onClick={() => reviewInvoice(pkg.id, 'approve', note)}
                          >
                            Approve
                          </Button>
                          <Button
                            outline
                            onClick={() => reviewInvoice(pkg.id, 'needs_review', note)}
                          >
                            Needs review
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="empty-state">
                  No packages are waiting for invoice review.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </Block>

      <Block className="content-grid">
        <Card className="section-card">
          <CardContent>
            <BlockTitle>Ship requests</BlockTitle>
            <div className="stacked-list">
              {shipRequests.length ? (
                shipRequests.map((request) => {
                  const client = getClientById(state, request.clientId)

                  return (
                    <div key={request.id} className="list-row">
                      <div className="list-row-main">
                        <div className="row-title">
                          <strong>{request.id.toUpperCase()}</strong>
                          <StatusPill status={request.status} kind="muted" />
                        </div>
                        <p>{client?.companyName}</p>
                        <p className="subtle-text">
                          Submitted {formatTimestamp(request.submittedAt)} · Packages:{' '}
                          {request.packageIds.length}
                        </p>
                      </div>
                      <div className="row-actions">
                        <div className="button-row">
                          <Button fill onClick={() => processShipRequest(request.id)}>
                            Mark processed
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="empty-state">No open ship requests.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="section-card">
          <CardContent>
            <BlockTitle>All packages</BlockTitle>
            <div className="toolbar">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search packages, clients, or statuses"
              />
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)}>
                <option value="recent">Most recent</option>
                <option value="tracking">Tracking number</option>
                <option value="status">Status</option>
              </select>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Client</th>
                    <th>Dimensions</th>
                    <th>Weight</th>
                    <th>Status</th>
                    <th>Arrival</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg) => {
                    const client = getClientById(state, pkg.clientId)
                    return (
                      <tr key={pkg.id}>
                        <td>
                          <strong>{pkg.trackingNumber}</strong>
                          <div className="subtle-text">{pkg.description}</div>
                        </td>
                        <td>{client?.companyName}</td>
                        <td>{formatDimensions(pkg)}</td>
                        <td>
                          {pkg.weight} {pkg.weightUnit}
                        </td>
                        <td>
                          <StatusPill status={pkg.status} />
                        </td>
                        <td>
                          {pkg.status === 'shipped' || pkg.status === 'ready_for_pickup' ? (
                            <div className="button-row compact">
                              <Button
                                small
                                outline
                                onClick={() => finalizePackage(pkg.id, 'ready_for_pickup')}
                              >
                                Pickup
                              </Button>
                              <Button
                                small
                                fill
                                onClick={() => finalizePackage(pkg.id, 'delivered')}
                              >
                                Delivered
                              </Button>
                            </div>
                          ) : (
                            <span className="subtle-text">Awaiting transit</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </Block>

      <Block>
        <BlockTitle>Client roster</BlockTitle>
        <div className="client-grid">
          {state.clients.map((client) => {
            const packageCount = state.packages.filter((pkg) => pkg.clientId === client.id).length
            return (
              <Card key={client.id} className="mini-card">
                <CardContent>
                  <div className="mini-card-title">{client.companyName}</div>
                  <div className="subtle-text">{client.contactName}</div>
                  <div className="mini-card-meta">
                    {client.accountNumber} · {packageCount} packages
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </Block>
    </Page>
  )
}
