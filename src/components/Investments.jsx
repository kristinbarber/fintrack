import { useState } from 'react'
import { INVESTMENT_TYPES } from '../hooks/useFinance'

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

function pct(current, cost) {
  if (!cost || cost === 0) return null
  return (((current - cost) / cost) * 100).toFixed(2)
}

const EMPTY_FORM = { name: '', type: INVESTMENT_TYPES[0], costBasis: '', currentValue: '', notes: '' }

export default function Investments({ investments, onAdd, onUpdate, onDelete }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')

  const totalCost = investments.reduce((s, i) => s + Number(i.costBasis || 0), 0)
  const totalCurrent = investments.reduce((s, i) => s + Number(i.currentValue), 0)
  const totalGain = totalCurrent - totalCost
  const totalGainPct = totalCost > 0 ? ((totalGain / totalCost) * 100).toFixed(2) : null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.currentValue) return
    onAdd({ ...form, costBasis: Number(form.costBasis) || 0, currentValue: Number(form.currentValue) })
    setForm(EMPTY_FORM)
    setShowForm(false)
  }

  const handleUpdateValue = (id) => {
    const val = Number(editValue)
    if (isNaN(val) || val < 0) return
    onUpdate(id, { currentValue: val })
    setEditingId(null)
    setEditValue('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Investments</h2>
          <p className="text-sm text-slate-500">Portfolio & net worth tracker</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? 'Cancel' : '+ Add Asset'}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">Portfolio Value</p>
          <p className="text-2xl font-bold text-slate-900">{fmt(totalCurrent)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">Cost Basis</p>
          <p className="text-2xl font-bold text-slate-600">{fmt(totalCost)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 mb-1">Total Gain / Loss</p>
          <p className={`text-2xl font-bold ${totalGain >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {totalGain >= 0 ? '+' : ''}{fmt(totalGain)}
            {totalGainPct && <span className="text-base ml-1">({totalGainPct}%)</span>}
          </p>
        </div>
      </div>

      {/* Add form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-slate-700">New Asset</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Name</label>
              <input
                type="text"
                placeholder="e.g. Apple Inc, Bitcoin, S&P 500 ETF"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
              >
                {INVESTMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Cost Basis ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Amount you invested"
                value={form.costBasis}
                onChange={(e) => setForm((f) => ({ ...f, costBasis: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Current Value ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Current market value"
                value={form.currentValue}
                onChange={(e) => setForm((f) => ({ ...f, currentValue: e.target.value }))}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 mb-1">Notes (optional)</label>
              <input
                type="text"
                placeholder="e.g. Roth IRA, brokerage account"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Add Asset
          </button>
        </form>
      )}

      {/* Asset list */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {investments.length === 0 ? (
          <p className="text-slate-400 text-sm p-6 text-center">No assets yet. Add your first investment above.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {investments.map((inv) => {
              const gain = Number(inv.currentValue) - Number(inv.costBasis || 0)
              const gainPct = pct(inv.currentValue, inv.costBasis)
              return (
                <div key={inv.id} className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 hover:bg-slate-50 group gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600">
                      {inv.type.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{inv.name}</p>
                      <p className="text-xs text-slate-400">{inv.type}{inv.notes ? ` · ${inv.notes}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      {editingId === inv.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-28 bg-white border border-blue-400 rounded px-2 py-1 text-sm text-slate-900 focus:outline-none"
                            autoFocus
                          />
                          <button onClick={() => handleUpdateValue(inv.id)} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">Save</button>
                          <button onClick={() => setEditingId(null)} className="text-xs text-slate-400 hover:text-slate-600">✕</button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setEditingId(inv.id); setEditValue(inv.currentValue) }}
                          className="text-sm font-semibold text-slate-800 hover:text-blue-600 transition-colors"
                          title="Click to update value"
                        >
                          {fmt(inv.currentValue)}
                        </button>
                      )}
                      {inv.costBasis > 0 && (
                        <p className={`text-xs ${gain >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                          {gain >= 0 ? '+' : ''}{fmt(gain)} ({gainPct}%)
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => onDelete(inv.id)}
                      className="text-slate-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all text-xs"
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      {investments.length > 0 && (
        <p className="text-xs text-slate-400 text-center">Click any value to update it</p>
      )}
    </div>
  )
}
