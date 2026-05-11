import { App, View } from 'framework7-react'
import routes from './routes'
import './App.css'
import { appName } from './lib/supabase/env'
import { WorkflowProvider } from './features/workflow/workflow-store'

const theme = import.meta.env.VITE_F7_THEME ?? 'auto'

export default function AppShell() {
  return (
    <WorkflowProvider>
      <App theme={theme} name={appName} routes={routes}>
        <View main url="/" />
      </App>
    </WorkflowProvider>
  )
}
