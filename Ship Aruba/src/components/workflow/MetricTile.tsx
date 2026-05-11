type MetricTileProps = {
  label: string
  value: string | number
  detail?: string
}

export default function MetricTile({ label, value, detail }: MetricTileProps) {
  return (
    <div className="metric-tile">
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      {detail ? <div className="metric-detail">{detail}</div> : null}
    </div>
  )
}
