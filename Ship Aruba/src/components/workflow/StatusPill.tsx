import { statusLabelMap, invoiceLabelMap, type InvoiceStatus, type PackageStatus } from '../../domain/workflow'

type PillKind = 'package' | 'invoice' | 'muted'

type StatusPillProps = {
  status: PackageStatus | InvoiceStatus | string
  kind?: PillKind
}

export default function StatusPill({ status, kind = 'package' }: StatusPillProps) {
  const label =
    kind === 'invoice'
      ? invoiceLabelMap[status as InvoiceStatus] ?? status
      : kind === 'muted'
        ? status
        : statusLabelMap[status as PackageStatus] ?? status

  return <span className={`status-pill status-pill-${kind}`}>{label}</span>
}
