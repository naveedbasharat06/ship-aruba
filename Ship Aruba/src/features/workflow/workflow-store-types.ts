import type { NewPackageInput, PortalRole, ShipRequestRecord, WorkflowState } from '../../domain/workflow'

export type WorkflowContextValue = {
  state: WorkflowState
  switchRole: (role: PortalRole) => void
  switchClient: (clientId: string) => void
  addPackage: (packageInput: NewPackageInput) => void
  uploadInvoice: (packageId: string, fileName: string) => void
  reviewInvoice: (
    packageId: string,
    decision: 'approve' | 'needs_review',
    note?: string,
  ) => void
  createShipRequest: (packageIds: string[]) => void
  processShipRequest: (requestId: string) => void
  finalizePackage: (packageId: string, status: 'ready_for_pickup' | 'delivered') => void
}

export type WorkflowAction =
  | { type: 'hydrate'; state: WorkflowState }
  | { type: 'switch_role'; role: PortalRole }
  | { type: 'switch_client'; clientId: string }
  | { type: 'add_package'; packageRecord: import('../../domain/workflow').PackageRecord }
  | {
      type: 'upload_invoice'
      packageId: string
      fileName: string
    }
  | {
      type: 'review_invoice'
      packageId: string
      decision: 'approve' | 'needs_review'
      note: string
    }
  | {
      type: 'create_ship_request'
      request: ShipRequestRecord
    }
  | {
      type: 'process_ship_request'
      requestId: string
    }
  | {
      type: 'finalize_package'
      packageId: string
      status: 'ready_for_pickup' | 'delivered'
    }
