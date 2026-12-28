import { useCallback, useEffect, useState } from 'react'
import { Activity, RefreshCw } from 'lucide-react'
import { monitoringService } from '../services/phase5Service'
import { getApiError } from '../utils/formatters'
import MonitoringCard from '../components/phase5/MonitoringCard'
import MetricsChart from '../components/phase5/MetricsChart'
import Loading from '../components/common/Loading'
import ErrorMessage from '../components/common/ErrorMessage'
import EmptyState from '../components/common/EmptyState'

export default function Monitoring() {
  const [items, setItems] = useState([])
  const [selected, setSelected] = useState(null)
  const [history, setHistory] = useState([])
  const [historyVersion, setHistoryVersion] = useState(0)
  const [lastRefresh, setLastRefresh] = useState(() => new Date())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await monitoringService.list()
      setItems(response.data.monitoring || [])
      setLastRefresh(new Date())
    } catch (err) {
      setError(getApiError(err, 'Unable to load monitoring data'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const interval = window.setInterval(load, 30000)
    return () => window.clearInterval(interval)
  }, [load])

  useEffect(() => {
    if (!selected) return
    let active = true
    monitoringService.history(selected._id, { limit: 50 }).then((response) => {
      if (!active) return
      const rows = (response.data.history || []).slice().reverse().map((item) => ({
        label: new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        cpu: item.cpu,
        memory: item.memory,
        disk: item.disk,
      }))
      setHistory(rows)
    }).catch((err) => {
      if (!active) return
      setError(getApiError(err, 'Unable to load monitoring history'))
    })
    return () => { active = false }
  }, [selected, historyVersion])

  const openResource = async (resource) => {
    try {
      await monitoringService.get(resource._id)
      setSelected(resource)
      setHistoryVersion((version) => version + 1)
      await load()
    } catch (err) {
      setError(getApiError(err, 'Unable to refresh resource metrics'))
    }
  }

  if (loading && !items.length) return <Loading label="Loading monitoring data..." />

  return (
    <div className="page-content">
      <section className="page-heading">
        <div><p className="eyebrow">Simulated cloud monitoring</p><h2>Monitoring</h2></div>
        <button className="button button-secondary" type="button" onClick={load}><RefreshCw size={16} /> Refresh</button>
      </section>
      <div className="alert alert-warning">Monitoring metrics are application-generated simulations. They are not AWS, Azure, or GCP provider data.</div>
      <ErrorMessage message={error} />
      {!items.length ? (
        <EmptyState icon={Activity} title="No monitoring data" description="Create a resource to begin simulated monitoring." />
      ) : (
        <>
          <section className="monitoring-grid">
            {items.map((item) => <MonitoringCard key={item.resource._id} item={item} onOpen={openResource} />)}
          </section>
          {selected && (
            <>
              <section className="monitoring-selected">
                <div className="panel panel-header"><div><p>Selected resource</p><h3>{selected.name}</h3></div></div>
                <p className="muted">Last refresh: {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
              </section>
              <section className="charts-grid three-charts">
                <MetricsChart data={history} field="cpu" title="CPU utilization" color="#2563eb" />
                <MetricsChart data={history} field="memory" title="Memory utilization" color="#7c3aed" />
                <MetricsChart data={history} field="disk" title="Disk utilization" color="#d97706" />
              </section>
            </>
          )}
        </>
      )}
    </div>
  )
}
