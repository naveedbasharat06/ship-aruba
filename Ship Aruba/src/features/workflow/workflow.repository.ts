import { getSupabaseClient } from '../../lib/supabase/client'
import type { Database } from '../../lib/supabase/database.types'
import {
  initialWorkflowState,
  type ClientRecord,
  type InvoiceRecord,
  type PackageRecord,
  type ShipRequestRecord,
  type StatusHistoryEntry,
  type WorkflowState,
} from '../../domain/workflow'

type ClientRow = Database['public']['Tables']['clients']['Row']
type PackageRow = Database['public']['Tables']['packages']['Row']
type InvoiceRow = Database['public']['Tables']['invoices']['Row']
type ShipRequestRow = Database['public']['Tables']['ship_requests']['Row']
type ShipRequestPackageRow = Database['public']['Tables']['ship_request_packages']['Row']
type StatusHistoryRow = Database['public']['Tables']['package_status_history']['Row']

export type WorkflowDatabaseSnapshot = {
  clients: ClientRecord[]
  packages: PackageRecord[]
  shipRequests: ShipRequestRecord[]
}

function mapClient(row: ClientRow): ClientRecord {
  return {
    id: row.id,
    companyName: row.company_name,
    contactName: row.contact_name,
    email: row.email,
    accountNumber: row.account_number,
    suiteNumber: row.suite_number,
  }
}

function mapInvoiceRow(row?: InvoiceRow): InvoiceRecord {
  if (!row) {
    return { status: 'not_uploaded' }
  }

  return {
    status: row.review_status as InvoiceRecord['status'],
    fileName: row.file_name ?? undefined,
    uploadedAt: row.uploaded_at ?? undefined,
    adminNote: row.admin_notes ?? undefined,
  }
}

function mapStatusHistory(rows: StatusHistoryRow[]): StatusHistoryEntry[] {
  return rows
    .sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())
    .map((row) => ({
      id: row.id,
      at: row.created_at,
      actor: row.changed_by_role as StatusHistoryEntry['actor'],
      title: row.new_status.replaceAll('_', ' '),
      note: row.note ?? undefined,
    }))
}

function mapPackage(
  row: PackageRow,
  invoice?: InvoiceRow,
  historyRows: StatusHistoryRow[] = [],
): PackageRecord {
  return {
    id: row.id,
    trackingNumber: row.tracking_number,
    clientId: row.client_id,
    description: row.description,
    contents: row.contents,
    width: row.width,
    height: row.height,
    length: row.length,
    weight: row.weight,
    weightUnit: row.weight_unit as PackageRecord['weightUnit'],
    currentLocation: row.current_location as PackageRecord['currentLocation'],
    status: row.status as PackageRecord['status'],
    invoice: mapInvoiceRow(invoice),
    shipRequestId: row.ship_request_id,
    statusHistory: mapStatusHistory(historyRows.filter((entry) => entry.package_id === row.id)),
  }
}

function mapShipRequest(row: ShipRequestRow, packages: ShipRequestPackageRow[]): ShipRequestRecord {
  return {
    id: row.id,
    clientId: row.client_id,
    packageIds: packages.filter((entry) => entry.ship_request_id === row.id).map((entry) => entry.package_id),
    submittedAt: row.submitted_at,
    status: row.processing_status as ShipRequestRecord['status'],
    processedAt: row.processed_at ?? undefined,
    shippedAt: row.shipped_at ?? undefined,
  }
}

export async function loadWorkflowState(): Promise<WorkflowState | null> {
  const supabase = getSupabaseClient()

  const [
    clientsResult,
    packagesResult,
    invoicesResult,
    shipRequestsResult,
    shipRequestPackagesResult,
    historyResult,
  ] = await Promise.all([
    supabase.from('clients').select('*').order('created_at', { ascending: true }),
    supabase.from('packages').select('*').order('created_at', { ascending: true }),
    supabase.from('invoices').select('*').order('created_at', { ascending: true }),
    supabase.from('ship_requests').select('*').order('created_at', { ascending: true }),
    supabase.from('ship_request_packages').select('*').order('created_at', { ascending: true }),
    supabase.from('package_status_history').select('*').order('created_at', { ascending: false }),
  ])

  const firstError =
    clientsResult.error ??
    packagesResult.error ??
    invoicesResult.error ??
    shipRequestsResult.error ??
    shipRequestPackagesResult.error ??
    historyResult.error

  if (firstError) {
    throw firstError
  }

  const clients = clientsResult.data?.map(mapClient) ?? []
  if (!clients.length) {
    return null
  }

  const invoiceByPackage = new Map((invoicesResult.data ?? []).map((row) => [row.package_id, row]))
  const historyByPackage = new Map<string, StatusHistoryRow[]>()

  for (const row of historyResult.data ?? []) {
    const current = historyByPackage.get(row.package_id) ?? []
    current.push(row)
    historyByPackage.set(row.package_id, current)
  }

  const packages = (packagesResult.data ?? []).map((row) =>
    mapPackage(row, invoiceByPackage.get(row.id), historyByPackage.get(row.id) ?? []),
  )

  const shipRequests = (shipRequestsResult.data ?? []).map((row) =>
    mapShipRequest(row, shipRequestPackagesResult.data ?? []),
  )

  return {
    role: initialWorkflowState.role,
    currentClientId: clients[0]?.id ?? initialWorkflowState.currentClientId,
    clients,
    packages,
    shipRequests,
  }
}

function toClientRow(client: ClientRecord): ClientRow {
  return {
    id: client.id,
    company_name: client.companyName,
    contact_name: client.contactName,
    email: client.email,
    account_number: client.accountNumber,
    suite_number: client.suiteNumber,
    created_at: new Date().toISOString(),
  }
}

function toPackageRow(pkg: PackageRecord): PackageRow {
  return {
    id: pkg.id,
    client_id: pkg.clientId,
    tracking_number: pkg.trackingNumber,
    description: pkg.description,
    contents: pkg.contents,
    width: pkg.width,
    height: pkg.height,
    length: pkg.length,
    weight: pkg.weight,
    weight_unit: pkg.weightUnit,
    current_location: pkg.currentLocation,
    status: pkg.status,
    ship_request_id: pkg.shipRequestId ?? null,
    received_at: pkg.statusHistory[pkg.statusHistory.length - 1]?.at ?? new Date().toISOString(),
    created_at: pkg.statusHistory[pkg.statusHistory.length - 1]?.at ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

function toInvoiceRow(pkg: PackageRecord): InvoiceRow | null {
  if (pkg.invoice.status === 'not_uploaded') {
    return null
  }

  return {
    id: pkg.id,
    package_id: pkg.id,
    file_name: pkg.invoice.fileName ?? null,
    file_path: null,
    uploaded_at: pkg.invoice.uploadedAt ?? null,
    review_status: pkg.invoice.status,
    admin_notes: pkg.invoice.adminNote ?? null,
    reviewed_at: pkg.invoice.status === 'pending_review' ? null : pkg.invoice.uploadedAt ?? null,
    created_at: pkg.invoice.uploadedAt ?? new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

function toShipRequestRow(request: ShipRequestRecord): ShipRequestRow {
  return {
    id: request.id,
    client_id: request.clientId,
    processing_status: request.status,
    submitted_at: request.submittedAt,
    processed_at: request.processedAt ?? null,
    shipped_at: request.shippedAt ?? null,
    created_at: request.submittedAt,
    updated_at: new Date().toISOString(),
  }
}

function toShipRequestPackageRows(request: ShipRequestRecord): ShipRequestPackageRow[] {
  return request.packageIds.map((packageId) => ({
    ship_request_id: request.id,
    package_id: packageId,
    created_at: request.submittedAt,
  }))
}

function toStatusHistoryRows(pkg: PackageRecord): StatusHistoryRow[] {
  return pkg.statusHistory.map((entry, index) => ({
    id: entry.id,
    package_id: pkg.id,
    old_status: index + 1 < pkg.statusHistory.length ? pkg.statusHistory[index + 1].title : null,
    new_status: entry.title,
    changed_by_role: entry.actor,
    note: entry.note ?? null,
    created_at: entry.at,
  }))
}

export async function saveWorkflowState(state: WorkflowState): Promise<void> {
  const supabase = getSupabaseClient()

  const clientRows = state.clients.map(toClientRow)
  const packageRows = state.packages.map(toPackageRow)
  const invoiceRows = state.packages.map(toInvoiceRow).filter(Boolean) as InvoiceRow[]
  const shipRequestRows = state.shipRequests.map(toShipRequestRow)
  const shipRequestPackageRows = state.shipRequests.flatMap(toShipRequestPackageRows)
  const historyRows = state.packages.flatMap(toStatusHistoryRows)

  const results = await Promise.all(
    [
      clientRows.length
        ? supabase.from('clients').upsert(clientRows, { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      packageRows.length
        ? supabase.from('packages').upsert(packageRows, { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      shipRequestRows.length
        ? supabase.from('ship_requests').upsert(shipRequestRows, { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      invoiceRows.length
        ? supabase.from('invoices').upsert(invoiceRows, { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      shipRequestPackageRows.length
        ? supabase.from('ship_request_packages').upsert(shipRequestPackageRows, {
            onConflict: 'ship_request_id,package_id',
          })
        : Promise.resolve({ error: null }),
      historyRows.length
        ? supabase.from('package_status_history').upsert(historyRows, { onConflict: 'id' })
        : Promise.resolve({ error: null }),
    ],
  )

  const firstError = results.find((result) => result.error)?.error
  if (firstError) {
    throw firstError
  }
}
