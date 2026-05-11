import { createContext, useContext } from 'react'
import type { WorkflowContextValue } from './workflow-store-types'

export const WorkflowContext = createContext<WorkflowContextValue | null>(null)

export function useWorkflow() {
  const context = useContext(WorkflowContext)
  if (!context) {
    throw new Error('useWorkflow must be used inside a WorkflowProvider.')
  }

  return context
}
