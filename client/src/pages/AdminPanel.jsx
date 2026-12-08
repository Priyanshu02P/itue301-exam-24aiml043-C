import { useCallback, useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { adminGet, adminSend } from '../services/api.js'
import { PARCEL_STATUSES, getStatusLabel } from '../utils/status.js'
import { buttonVariants, cardClass, inputClass } from '../utils/styles.js'

const money = (n) => `₹${Number(n ?? 0).toLocaleString('en-IN')}`

function useAdmin(path) {
  const { token } = useAuth()
  const [state, setState] = useState({ loading: true })
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: '' }))
    adminGet(token, path, controller.signal)
      .then((res) => setState({ res, loading: false }))
      .catch((e) => e.name !== 'AbortError' && setState({ error: e.message, loading: false }))
    return () => controller.abort()
  }, [token, path, version])
  return { ...state, reload: useCallback(() => setVersion((v) => v + 1), []) }
}

function Note({ loading, error, empty }) {
  const text = error || (loading ? 'Loading…' : empty ? 'Nothing found.' : '')
  return text ? <p role="status" className="p-4 text-sm text-muted">{text}</p> : null
}

function Overview() {
  const { res, loading, error } = useAdmin('stats')
  const d = res?.data
  if (!d) return <Note loading={loading} error={error} />
  const tiles = [['Parcels', d.parcels], ['Booked value', money(d.revenue)], ['Users', d.users], ['Open hubs', `${d.openHubs} / ${d.hubs}`]]
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className={`${cardClass} p-5`}>
            <p className="text-sm text-muted">{label}</p>
            <p className="text-2xl font-semibold text-foreground">{value}</p>
          </div>
        ))}
      </div>
      <div className={`${cardClass} flex flex-col gap-3 p-5`}>
        <h2 className="font-semibold text-foreground">Parcels by status</h2>
        {PARCEL_STATUSES.map((s) => (
          <div key={s} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-sm">
            <span>{getStatusLabel(s)}</span>
            <span className="h-2 rounded-full bg-surface-muted">
              <span className="block h-2 rounded-full bg-primary" style={{ width: `${d.parcels ? (d.statuses[s] / d.parcels) * 100 : 0}%` }} />
            </span>
            <span className="text-right">{d.statuses[s]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function List({ kind }) {
  const { token, customer } = useAuth()
  const { notify } = useToast()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { res, loading, error, reload } = useAdmin(`${kind}?${new URLSearchParams({ q, status, page })}`)
  const rows = res?.data ?? []
  const isUsers = kind === 'users'
  const myEmail = customer?.email

  const changeRole = async (target, role) => {
    if (!window.confirm(`Make ${target.email} ${role}?`)) return
    try {
      await adminSend(token, 'PATCH', `users/${target._id}/role`, { role })
      notify({ title: 'Role updated', description: `${target.email} is now ${role}.` })
      reload()
    } catch (e) {
      notify({ title: 'Could not change role', description: e.message })
    }
  }

  const heads = isUsers ? ['Name', 'Email', 'Role'] : ['Tracking ID', 'Customer', 'Route', 'Charge', 'Status']
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input aria-label="Search" placeholder={isUsers ? 'Search name or email' : 'Search tracking ID or city'} value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1) }} className={inputClass} />
        {!isUsers && (
          <select aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className={`${inputClass} sm:max-w-52`}>
            <option value="">All statuses</option>
            {PARCEL_STATUSES.map((s) => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
          </select>
        )}
      </div>
      <div className={`${cardClass} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead><tr>{heads.map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id} className="border-t border-border [&>td]:p-3">
                {isUsers ? (
                  <>
                    <td>{r.name}</td><td>{r.email}</td>
                    <td>
                      <select aria-label={`Role of ${r.email}`} value={r.role} disabled={r.email === myEmail}
                        onChange={(e) => changeRole(r, e.target.value)} className={inputClass}>
                        {['customer', 'agent', 'admin'].map((x) => <option key={x}>{x}</option>)}
                      </select>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="font-mono">{r.trackingId}</td><td>{r.customerId?.email ?? '—'}</td>
                    <td>{r.originHubId?.city ?? '—'} → {r.destinationCity}</td><td>{money(r.charge)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <Note loading={loading} error={error} empty={!rows.length} />
      </div>
      <div className="flex items-center justify-between text-sm text-muted">
        <button type="button" className={buttonVariants.secondary} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {res?.pages ?? 1} · {res?.total ?? 0} total</span>
        <button type="button" className={buttonVariants.secondary} disabled={page >= (res?.pages ?? 1)} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  )
}

function AddHub() {
  const { token } = useAuth()
  const { notify } = useToast()
  const empty = { name: '', city: '', pincode: '' }
  const [form, setForm] = useState(empty)
  const submit = async (e) => {
    e.preventDefault()
    try {
      await adminSend(token, 'POST', 'hubs', form)
      notify({ title: 'Hub added', description: form.name })
      setForm(empty)
    } catch (err) {
      notify({ title: 'Could not add hub', description: err.message })
    }
  }
  return (
    <form onSubmit={submit} className={`${cardClass} flex max-w-md flex-col gap-3 p-5`}>
      {Object.keys(empty).map((key) => (
        <input key={key} required aria-label={key} placeholder={key[0].toUpperCase() + key.slice(1)} value={form[key]}
          pattern={key === 'pincode' ? '\\d{6}' : undefined} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={inputClass} />
      ))}
      <button type="submit" className={buttonVariants.primary}>Add hub</button>
      <p className="text-sm text-muted">Open or close existing hubs under Hub Management.</p>
    </form>
  )
}

const TABS = { Overview: <Overview />, Parcels: <List key="parcels" kind="parcels" />, Users: <List key="users" kind="users" />, 'Add hub': <AddHub /> }

export default function AdminPanel() {
  const [tab, setTab] = useState('Overview')
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Admin Panel" />
      <div className="flex flex-wrap gap-2">
        {Object.keys(TABS).map((name) => (
          <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}
            className={tab === name ? buttonVariants.primary : buttonVariants.secondary}>{name}</button>
        ))}
      </div>
      {TABS[tab]}
    </div>
  )
}
