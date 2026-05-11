import { useEffect, useReducer, useRef, type ReactNode } from 'react'
import {
  canCreateShipRequest,
  canReviewInvoice,
  canUploadInvoice,
  createHistory,
  getClientById,
  getPackageById,
  getShipRequestById,
  initialWorkflowState,
  type PackageRecord,
  type ShipRequestRecord,
  type WorkflowState,
} from '../../domain/workflow'
import { WorkflowContext } from './workflow-context'
import { loadWorkflowState, saveWorkflowState } from './workflow.repository'
import type { WorkflowAction, WorkflowContextValue } from './workflow-store-types'

function workflowReducer(state: WorkflowState, action: WorkflowAction): WorkflowState {
  switch (action.type) {
    case 'hydrate':
      return action.state
    case 'switch_role':
      return { ...state, role: action.role }
    case 'switch_client':
      return { ...state, currentClientId: action.clientId }
    case 'add_package':
      return {
        ...state,
        packages: [action.packageRecord, ...state.packages],
      }
    case 'upload_invoice':
      return {
        ...state,
        packages: state.packages.map((pkg) => {
          if (pkg.id !== action.packageId) {
            return pkg
          }

          return {
            ...pkg,
            status: 'pending_invoice_review',
            invoice: {
              status: 'pending_review',
              fileName: action.fileName,
              uploadedAt: new Date().toISOString(),
            },
            statusHistory: [
              createHistory('client', 'Invoice uploaded', `Uploaded ${action.fileName}`),
              ...pkg.statusHistory,
            ],
          }
        }),
      }
    case 'review_invoice':
      return {
        ...state,
        packages: state.packages.map((pkg) => {
          if (pkg.id !== action.packageId) {
            return pkg
          }

          if (action.decision === 'approve') {
            return {
              ...pkg,
              status: 'invoice_approved',
              invoice: {
                ...pkg.invoice,
                status: 'approved',
                adminNote: action.note || undefined,
              },
              statusHistory: [
                createHistory('admin', 'Invoice approved', action.note),
                ...pkg.statusHistory,
              ],
            }
          }

          return {
            ...pkg,
            status: 'needs_review',
            invoice: {
              ...pkg.invoice,
              status: 'needs_review',
              adminNote: action.note || undefined,
            },
            statusHistory: [
              createHistory('admin', 'Invoice flagged for review', action.note),
              ...pkg.statusHistory,
            ],
          }
        }),
      }
    case 'create_ship_request':
      return {
        ...state,
        shipRequests: [action.request, ...state.shipRequests],
        packages: state.packages.map((pkg) => {
          if (!action.request.packageIds.includes(pkg.id)) {
            return pkg
          }

          return {
            ...pkg,
            status: 'ship_requested',
            shipRequestId: action.request.id,
            statusHistory: [
              createHistory('client', 'Ship request submitted', `Included in ${action.request.id}`),
              ...pkg.statusHistory,
            ],
          }
        }),
      }
    case 'process_ship_request':
      return {
        ...state,
        shipRequests: state.shipRequests.map((request) => {
          if (request.id !== action.requestId) {
            return request
          }

          return {
            ...request,
            status: 'shipped',
            processedAt: request.processedAt ?? new Date().toISOString(),
            shippedAt: new Date().toISOString(),
          }
        }),
        packages: state.packages.map((pkg) => {
          const request = state.shipRequests.find((item) => item.id === action.requestId)
          if (!request || !request.packageIds.includes(pkg.id)) {
            return pkg
          }

          return {
            ...pkg,
            status: 'shipped',
            currentLocation: 'In transit',
            statusHistory: [
              createHistory('admin', 'Shipped', `Processed through ${request.id}`),
              ...pkg.statusHistory,
            ],
          }
        }),
      }
    case 'finalize_package':
      return {
        ...state,
        packages: state.packages.map((pkg) => {
          if (pkg.id !== action.packageId) {
            return pkg
          }

          return {
            ...pkg,
            status: action.status,
            currentLocation: action.status === 'ready_for_pickup' ? 'Aruba Warehouse' : 'Customer address',
            statusHistory: [
              createHistory('admin', action.status === 'ready_for_pickup' ? 'Ready for pickup' : 'Delivered'),
              ...pkg.statusHistory,
            ],
          }
        }),
      }
    default:
      return state
  }
}

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(workflowReducer, initialWorkflowState)
  const hydratedRef = useRef(false)
  const syncTimerRef = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false

    const hydrate = async () => {
      try {
        const snapshot = await loadWorkflowState()

        if (cancelled) {
          return
        }

        if (snapshot) {
          dispatch({ type: 'hydrate', state: snapshot })
        } else {
          await saveWorkflowState(initialWorkflowState)
          if (!cancelled) {
            dispatch({ type: 'hydrate', state: initialWorkflowState })
          }
        }
      } catch (error) {
        if (!cancelled) {
          dispatch({ type: 'hydrate', state: initialWorkflowState })
        }

        console.error('Failed to hydrate workflow state from Supabase.', error)
      } finally {
        if (!cancelled) {
          hydratedRef.current = true
        }
      }
    }

    void hydrate()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!hydratedRef.current) {
      return
    }

    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current)
    }

    syncTimerRef.current = window.setTimeout(() => {
      void saveWorkflowState(state).catch((error) => {
        console.error('Failed to sync workflow state to Supabase.', error)
      })
    }, 250)

    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current)
      }
    }
  }, [state])

  const contextValue: WorkflowContextValue = {
    state,
    switchRole: (role) => dispatch({ type: 'switch_role', role }),
    switchClient: (clientId) => dispatch({ type: 'switch_client', clientId }),
    addPackage: (packageInput) => {
      const client = getClientById(state, packageInput.clientId)
      if (!client) {
        throw new Error('Select a client before adding a package.')
      }

      const packageRecord: PackageRecord = {
        id: `pkg-${crypto.randomUUID().slice(0, 8)}`,
        trackingNumber: packageInput.trackingNumber.trim(),
        clientId: packageInput.clientId,
        description: packageInput.description.trim(),
        contents: packageInput.contents.trim(),
        width: packageInput.width,
        height: packageInput.height,
        length: packageInput.length,
        weight: packageInput.weight,
        weightUnit: packageInput.weightUnit,
        currentLocation: 'US Warehouse',
        status: 'ready_to_send',
        invoice: { status: 'not_uploaded' },
        shipRequestId: null,
        statusHistory: [createHistory('admin', 'Package arrived', `Assigned to ${client.companyName}`)],
      }

      dispatch({ type: 'add_package', packageRecord })
    },
    uploadInvoice: (packageId, fileName) => {
      const pkg = getPackageById(state, packageId)
      if (!pkg) {
        throw new Error('Package not found.')
      }

      if (!canUploadInvoice(pkg)) {
        throw new Error('Invoices can only be uploaded for packages that are ready to send or flagged for review.')
      }

      dispatch({ type: 'upload_invoice', packageId, fileName })
    },
    reviewInvoice: (packageId, decision, note = '') => {
      const pkg = getPackageById(state, packageId)
      if (!pkg) {
        throw new Error('Package not found.')
      }

      if (!canReviewInvoice(pkg)) {
        throw new Error('Only packages waiting for invoice review can be processed.')
      }

      dispatch({ type: 'review_invoice', packageId, decision, note: note.trim() })
    },
    createShipRequest: (packageIds) => {
      const clientId = state.currentClientId
      const client = getClientById(state, clientId)
      if (!client) {
        throw new Error('Client not found.')
      }

      const packages = packageIds
        .map((packageId) => getPackageById(state, packageId))
        .filter(Boolean) as PackageRecord[]

      if (!packages.length) {
        throw new Error('Select at least one package.')
      }

      if (packages.some((pkg) => pkg.clientId !== clientId)) {
        throw new Error('Ship requests can only contain packages for the same client.')
      }

      if (packages.some((pkg) => !canCreateShipRequest(pkg))) {
        throw new Error('Every selected package must have an approved invoice before shipment.')
      }

      const request: ShipRequestRecord = {
        id: `req-${crypto.randomUUID().slice(0, 8)}`,
        clientId,
        packageIds,
        submittedAt: new Date().toISOString(),
        status: 'submitted',
      }

      dispatch({ type: 'create_ship_request', request })
    },
    processShipRequest: (requestId) => {
      const request = getShipRequestById(state, requestId)
      if (!request) {
        throw new Error('Ship request not found.')
      }

      if (request.status === 'shipped') {
        throw new Error('This ship request has already been shipped.')
      }

      dispatch({ type: 'process_ship_request', requestId })
    },
    finalizePackage: (packageId, status) => {
      const pkg = getPackageById(state, packageId)
      if (!pkg) {
        throw new Error('Package not found.')
      }

      if (pkg.status !== 'shipped' && pkg.status !== 'ready_for_pickup') {
        throw new Error('Only shipped packages can be marked as arriving in Aruba.')
      }

      dispatch({ type: 'finalize_package', packageId, status })
    },
  }

  return <WorkflowContext.Provider value={contextValue}>{children}</WorkflowContext.Provider>
}
