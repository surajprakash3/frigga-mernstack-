import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#16a34a', '#64748b', '#f59e0b']

export default function ResourceStatusChart({ data }) {
  if (!data.length || data.every((item) => item.value === 0)) {
    return <div className="chart-empty">No resource data available</div>
  }

  return (
    <div className="chart-container status-chart">
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={3}>
            {data.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
