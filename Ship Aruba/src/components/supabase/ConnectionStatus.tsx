import { useEffect, useState } from 'react'
import { Button, Card, CardContent, Link } from 'framework7-react'
import { getSupabaseClient } from '../../lib/supabase/client'
import { getSupabaseKey, getSupabaseUrl } from '../../lib/supabase/env'

type Status =
  | { state: 'checking'; message: string }
  | { state: 'connected'; message: string }
  | { state: 'reachable'; message: string }
  | { state: 'missing-env'; message: string }
  | { state: 'error'; message: string }

const initialStatus: Status = {
  state: 'checking',
  message: 'Checking your Supabase connection...',
}

export default function ConnectionStatus() {
  const [status, setStatus] = useState<Status>(initialStatus)

  const runCheck = async () => {
      try {
      getSupabaseUrl()
      getSupabaseKey()

      const supabase = getSupabaseClient()
      const { error } = await supabase.from('packages').select('id').limit(1)

      if (!error) {
        setStatus({
          state: 'connected',
          message: 'Supabase is connected and the workflow tables are readable.',
        })
        return
      }

      if (error.code === '42501') {
        setStatus({
          state: 'reachable',
          message:
            'Supabase is reachable, but the workflow tables are protected by RLS for reads. That is normal if you only allow inserts.',
        })
        return
      }

      setStatus({
        state: 'error',
        message: error.message || 'Supabase returned an unexpected error.',
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Connection check failed.'

      if (message.includes('VITE_SUPABASE')) {
        setStatus({
          state: 'missing-env',
          message:
            'Supabase env vars are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.',
        })
        return
      }

      setStatus({
        state: 'error',
        message,
      })
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runCheck()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [])

  const badgeClass =
    status.state === 'connected'
      ? 'connection-badge connection-badge-connected'
      : status.state === 'reachable'
        ? 'connection-badge connection-badge-reachable'
        : status.state === 'missing-env'
          ? 'connection-badge connection-badge-missing'
          : 'connection-badge connection-badge-error'

  return (
    <Card className="connection-card">
      <CardContent>
        <div className={badgeClass}>{status.state.replace('-', ' ')}</div>
        <h2>Supabase connection status</h2>
        <p>{status.message}</p>
        <div className="connection-actions">
          <Button small fill onClick={() => void runCheck()}>
            Recheck
          </Button>
          <Link
            href="https://supabase.com/dashboard"
            target="_blank"
            external
            className="connection-link"
          >
            Open Supabase dashboard
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
