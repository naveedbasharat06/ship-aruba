export type PortalRole = 'admin' | 'client'

export type PackageStatus =
  | 'ready_to_send'
  | 'pending_invoice_review'
  | 'invoice_approved'
  | 'needs_review'
  | 'ship_requested'
  | 'shipped'
  | 'ready_for_pickup'
  | 'delivered'

export type InvoiceStatus = 'not_uploaded' | 'pending_review' | 'approved' | 'needs_review'

export type ShipRequestStatus = 'submitted' | 'processed' | 'shipped'

export interface ClientRecord {
  id: string
  companyName: string
  contactName: string
  email: string
  accountNumber: string
  suiteNumber: string
}

export interface StatusHistoryEntry {
  id: string
  at: string
  actor: PortalRole
  title: string
  note?: string
}

export interface InvoiceRecord {
  status: InvoiceStatus
  fileName?: string
  uploadedAt?: string
  adminNote?: string
}

export interface PackageRecord {
  id: string
  trackingNumber: string
  clientId: string
  description: string
  contents: string
  width: number
  height: number
  length: number
  weight: number
  weightUnit: 'kg' | 'lb'
  currentLocation: 'US Warehouse' | 'In transit' | 'Aruba Warehouse' | 'Customer address'
  status: PackageStatus
  invoice: InvoiceRecord
  shipRequestId?: string | null
  statusHistory: StatusHistoryEntry[]
}

export interface ShipRequestRecord {
  id: string
  clientId: string
  packageIds: string[]
  submittedAt: string
  status: ShipRequestStatus
  processedAt?: string
  shippedAt?: string
}

export interface WorkflowState {
  role: PortalRole
  currentClientId: string
  clients: ClientRecord[]
  packages: PackageRecord[]
  shipRequests: ShipRequestRecord[]
}

export interface NewPackageInput {
  clientId: string
  trackingNumber: string
  description: string
  contents: string
  width: number
  height: number
  length: number
  weight: number
  weightUnit: 'kg' | 'lb'
}

export interface WorkflowMetrics {
  readyToSend: number
  pendingInvoiceReview: number
  invoiceApproved: number
  shipRequested: number
  shipped: number
  readyForPickup: number
  delivered: number
  clients: number
  openShipRequests: number
}

const isoNow = () => new Date().toISOString()

const historyEntry = (
  actor: PortalRole,
  title: string,
  note?: string,
  at: string = isoNow(),
): StatusHistoryEntry => ({
  id: crypto.randomUUID(),
  at,
  actor,
  title,
  note,
})

const makePackage = (packageRecord: Omit<PackageRecord, 'statusHistory'>, history: StatusHistoryEntry[]): PackageRecord => ({
  ...packageRecord,
  statusHistory: history,
})

export const statusLabelMap: Record<PackageStatus, string> = {
  ready_to_send: 'Ready to Send',
  pending_invoice_review: 'Pending Invoice Review',
  invoice_approved: 'Invoice Approved',
  needs_review: 'Needs Review',
  ship_requested: 'Ship Requested',
  shipped: 'Shipped',
  ready_for_pickup: 'Ready for Pickup',
  delivered: 'Delivered',
}

export const invoiceLabelMap: Record<InvoiceStatus, string> = {
  not_uploaded: 'Not uploaded',
  pending_review: 'Pending review',
  approved: 'Approved',
  needs_review: 'Needs review',
}

export const initialWorkflowState: WorkflowState = {
  role: 'admin',
  currentClientId: 'coral-line-studio',
  clients: [
    {
      id: 'coral-line-studio',
      companyName: 'Coral Line Studio',
      contactName: 'Mireya Solano',
      email: 'mireya@coralline.studio',
      accountNumber: 'SU-2041',
      suiteNumber: '14B',
    },
    {
      id: 'isla-imports',
      companyName: 'Isla Imports',
      contactName: 'Nadia Rios',
      email: 'nadia@islaimports.com',
      accountNumber: 'SU-2088',
      suiteNumber: '08C',
    },
    {
      id: 'harbor-labs',
      companyName: 'Harbor Labs Aruba',
      contactName: 'Mateo Varela',
      email: 'mateo@harborlabs.aw',
      accountNumber: 'SU-2130',
      suiteNumber: '22A',
    },
  ],
  packages: [
    makePackage(
      {
        id: 'pkg-18472',
        trackingNumber: 'RBX-18472-A',
        clientId: 'coral-line-studio',
        description: 'Ceramic display samples for the summer retail launch',
        contents: 'Fragile decor samples',
        width: 32,
        height: 24,
        length: 18,
        weight: 7.4,
        weightUnit: 'kg',
        currentLocation: 'US Warehouse',
        status: 'ready_to_send',
        invoice: { status: 'not_uploaded' },
        shipRequestId: null,
      },
      [historyEntry('admin', 'Package arrived', 'Logged into the US warehouse intake queue.')],
    ),
    makePackage(
      {
        id: 'pkg-18473',
        trackingNumber: 'RBX-18473-B',
        clientId: 'coral-line-studio',
        description: 'Tabletop lighting components',
        contents: 'Glass fixtures',
        width: 46,
        height: 28,
        length: 24,
        weight: 11.2,
        weightUnit: 'kg',
        currentLocation: 'US Warehouse',
        status: 'pending_invoice_review',
        invoice: {
          status: 'pending_review',
          fileName: 'invoice-rbx-18473.pdf',
          uploadedAt: isoNow(),
        },
        shipRequestId: null,
      },
      [
        historyEntry('client', 'Invoice uploaded', 'Invoice file attached and queued for admin review.', isoNow()),
        historyEntry('admin', 'Package arrived', 'Logged into the US warehouse intake queue.', isoNow()),
      ],
    ),
    makePackage(
      {
        id: 'pkg-18474',
        trackingNumber: 'RBX-18474-C',
        clientId: 'isla-imports',
        description: 'Retail shelving brackets',
        contents: 'Hardware components',
        width: 52,
        height: 18,
        length: 19,
        weight: 22,
        weightUnit: 'lb',
        currentLocation: 'US Warehouse',
        status: 'invoice_approved',
        invoice: {
          status: 'approved',
          fileName: 'invoice-rbx-18474.jpg',
          uploadedAt: isoNow(),
        },
        shipRequestId: null,
      },
      [
        historyEntry('admin', 'Invoice approved', 'Invoice validated and cleared for shipment.'),
        historyEntry('client', 'Invoice uploaded', 'Invoice attached before shipment.'),
        historyEntry('admin', 'Package arrived', 'Intake entry completed.'),
      ],
    ),
    makePackage(
      {
        id: 'pkg-18475',
        trackingNumber: 'RBX-18475-D',
        clientId: 'isla-imports',
        description: 'Shop display cartons',
        contents: 'Retail cartons',
        width: 41,
        height: 35,
        length: 26,
        weight: 28,
        weightUnit: 'lb',
        currentLocation: 'In transit',
        status: 'ship_requested',
        invoice: {
          status: 'approved',
          fileName: 'invoice-rbx-18475.png',
          uploadedAt: isoNow(),
        },
        shipRequestId: 'req-1182',
      },
      [
        historyEntry('client', 'Ship request submitted', 'Included in request SR-1182.'),
        historyEntry('admin', 'Invoice approved', 'Invoice validated and cleared for shipment.'),
        historyEntry('client', 'Invoice uploaded', 'Invoice attached before shipment.'),
        historyEntry('admin', 'Package arrived', 'Intake entry completed.'),
      ],
    ),
    makePackage(
      {
        id: 'pkg-18476',
        trackingNumber: 'RBX-18476-E',
        clientId: 'harbor-labs',
        description: 'Medical demo cases',
        contents: 'Presentation cases',
        width: 29,
        height: 16,
        length: 20,
        weight: 5.8,
        weightUnit: 'kg',
        currentLocation: 'Aruba Warehouse',
        status: 'ready_for_pickup',
        invoice: {
          status: 'approved',
          fileName: 'invoice-rbx-18476.pdf',
          uploadedAt: isoNow(),
        },
        shipRequestId: 'req-1181',
      },
      [
        historyEntry('admin', 'Ready for pickup', 'Available in the Aruba warehouse.'),
        historyEntry('admin', 'Shipped', 'Transferred to Aruba and waiting for pickup.'),
        historyEntry('client', 'Ship request submitted', 'Included in request SR-1181.'),
        historyEntry('admin', 'Invoice approved', 'Invoice approved and queued for shipping.'),
        historyEntry('client', 'Invoice uploaded', 'Invoice attached for shipment approval.'),
        historyEntry('admin', 'Package arrived', 'Logged into the US warehouse intake queue.'),
      ],
    ),
    makePackage(
      {
        id: 'pkg-18477',
        trackingNumber: 'RBX-18477-F',
        clientId: 'harbor-labs',
        description: 'Remote demo accessories',
        contents: 'Accessories kit',
        width: 23,
        height: 18,
        length: 15,
        weight: 4.2,
        weightUnit: 'kg',
        currentLocation: 'Customer address',
        status: 'delivered',
        invoice: {
          status: 'approved',
          fileName: 'invoice-rbx-18477.pdf',
          uploadedAt: isoNow(),
        },
        shipRequestId: 'req-1180',
      },
      [
        historyEntry('admin', 'Delivered', 'Delivered directly to the customer address.'),
        historyEntry('admin', 'Shipped', 'Handed off to the shipping partner.'),
        historyEntry('client', 'Ship request submitted', 'Included in request SR-1180.'),
        historyEntry('admin', 'Invoice approved', 'Invoice approved and queued for shipping.'),
        historyEntry('client', 'Invoice uploaded', 'Invoice attached for shipment approval.'),
        historyEntry('admin', 'Package arrived', 'Logged into the US warehouse intake queue.'),
      ],
    ),
  ],
  shipRequests: [
    {
      id: 'req-1180',
      clientId: 'harbor-labs',
      packageIds: ['pkg-18477'],
      submittedAt: isoNow(),
      status: 'shipped',
      processedAt: isoNow(),
      shippedAt: isoNow(),
    },
    {
      id: 'req-1181',
      clientId: 'harbor-labs',
      packageIds: ['pkg-18476'],
      submittedAt: isoNow(),
      status: 'shipped',
      processedAt: isoNow(),
      shippedAt: isoNow(),
    },
    {
      id: 'req-1182',
      clientId: 'isla-imports',
      packageIds: ['pkg-18475'],
      submittedAt: isoNow(),
      status: 'submitted',
    },
  ],
}

export function getClientById(state: WorkflowState, clientId: string) {
  return state.clients.find((client) => client.id === clientId)
}

export function getPackageById(state: WorkflowState, packageId: string) {
  return state.packages.find((pkg) => pkg.id === packageId)
}

export function getShipRequestById(state: WorkflowState, requestId: string) {
  return state.shipRequests.find((request) => request.id === requestId)
}

export function getWorkflowMetrics(state: WorkflowState): WorkflowMetrics {
  const counts = state.packages.reduce(
    (acc, pkg) => {
      acc[pkg.status] += 1
      return acc
    },
    {
      ready_to_send: 0,
      pending_invoice_review: 0,
      invoice_approved: 0,
      needs_review: 0,
      ship_requested: 0,
      shipped: 0,
      ready_for_pickup: 0,
      delivered: 0,
    } as Record<PackageStatus, number>,
  )

  return {
    readyToSend: counts.ready_to_send,
    pendingInvoiceReview: counts.pending_invoice_review,
    invoiceApproved: counts.invoice_approved,
    shipRequested: counts.ship_requested,
    shipped: counts.shipped,
    readyForPickup: counts.ready_for_pickup,
    delivered: counts.delivered,
    clients: state.clients.length,
    openShipRequests: state.shipRequests.filter((request) => request.status !== 'shipped').length,
  }
}

export function getPackagesForClient(state: WorkflowState, clientId: string) {
  return state.packages.filter((pkg) => pkg.clientId === clientId)
}

export function getPackagesNeedingInvoiceReview(state: WorkflowState) {
  return state.packages.filter((pkg) => pkg.status === 'pending_invoice_review')
}

export function getShipRequestsForAdmin(state: WorkflowState) {
  return state.shipRequests.filter((request) => request.status !== 'shipped')
}

export function getInvoiceApprovedPackages(state: WorkflowState, clientId: string) {
  return state.packages.filter(
    (pkg) => pkg.clientId === clientId && pkg.status === 'invoice_approved' && !pkg.shipRequestId,
  )
}

export function getClientPackagesByStatus(state: WorkflowState, clientId: string) {
  return getPackagesForClient(state, clientId).reduce(
    (acc, pkg) => {
      acc[pkg.status].push(pkg)
      return acc
    },
    {
      ready_to_send: [] as PackageRecord[],
      pending_invoice_review: [] as PackageRecord[],
      invoice_approved: [] as PackageRecord[],
      needs_review: [] as PackageRecord[],
      ship_requested: [] as PackageRecord[],
      shipped: [] as PackageRecord[],
      ready_for_pickup: [] as PackageRecord[],
      delivered: [] as PackageRecord[],
    },
  )
}

export function canCreateShipRequest(pkg: PackageRecord) {
  return pkg.status === 'invoice_approved' && pkg.invoice.status === 'approved' && !pkg.shipRequestId
}

export function canUploadInvoice(pkg: PackageRecord) {
  return pkg.status === 'ready_to_send' || pkg.status === 'needs_review'
}

export function canReviewInvoice(pkg: PackageRecord) {
  return pkg.status === 'pending_invoice_review'
}

export function createHistory(actor: PortalRole, title: string, note?: string) {
  return historyEntry(actor, title, note)
}
