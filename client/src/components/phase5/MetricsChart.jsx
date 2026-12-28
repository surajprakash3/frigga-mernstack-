import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function MetricsChart({ data, field, title, color }) {
  if (!data.length) return <div className="chart-empty">No monitoring history available</div>
  return (
    <article className="panel chart-panel">
      <header className="panel-header"><div><p>Simulated metrics</p><h3>{title}</h3></div></header>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf4" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
            <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={11} />
            <Tooltip />
            <Line type="monotone" dataKey={field} stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </article>
  )
}
