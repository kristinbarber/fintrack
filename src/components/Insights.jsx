import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316']

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 text-sm shadow-md">
      <p className="text-slate-600 mb-1 font-medium">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.stroke || p.fill || p.color }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  )
}

function getMonthlyData(transactions) {
  const map = {}
  transactions.forEach((t) => {
    const m = t.date.slice(0, 7)
    if (!map[m]) map[m] = { month: m, income: 0, expenses: 0 }
    if (t.type === 'income') map[m].income += Number(t.amount)
    else map[m].expenses += Number(t.amount)
  })
  const arr = Object.values(map).sort((a, b) => a.month.localeCompare(b.month))
  let cum = 0
  return arr.map((d) => {
    cum += d.income - d.expenses
    return { ...d, savings: d.income - d.expenses, cumSavings: cum }
  })
}

function getByCategory(transactions, type) {
  const map = {}
  transactions.filter((t) => t.type === type).forEach((t) => {
    map[t.category] = (map[t.category] || 0) + Number(t.amount)
  })
  return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
}

function getTopExpenses(transactions) {
  return [...transactions]
    .filter((t) => t.type === 'expense')
    .sort((a, b) => Number(b.amount) - Number(a.amount))
    .slice(0, 8)
}

function getInvestmentByType(investments) {
  const map = {}
  investments.forEach((i) => {
    map[i.type] = (map[i.type] || 0) + Number(i.currentValue)
  })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

export default function Insights({ transactions, investments }) {
  const monthly = getMonthlyData(transactions)
  const expCat = getByCategory(transactions, 'expense')
  const incCat = getByCategory(transactions, 'income')
  const topExpenses = getTopExpenses(transactions)
  const invByType = getInvestmentByType(investments)

  const avgMonthlyExpense = monthly.length
    ? monthly.reduce((s, m) => s + m.expenses, 0) / monthly.length : 0
  const avgSavings = monthly.length
    ? monthly.reduce((s, m) => s + m.savings, 0) / monthly.length : 0
  const bestMonth = monthly.length
    ? monthly.reduce((best, m) => (m.savings > best.savings ? m : best), monthly[0]) : null

  const noData = transactions.length === 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Insights</h2>
        <p className="text-sm text-slate-500">Trends and analytics</p>
      </div>

      {noData ? (
        <div className="bg-white rounded-xl p-10 border border-slate-200 shadow-sm text-center">
          <p className="text-slate-400">No data yet. Add transactions to see insights.</p>
        </div>
      ) : (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Avg Monthly Expenses</p>
              <p className="text-xl font-bold text-red-500 mt-1">{fmt(avgMonthlyExpense)}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Avg Monthly Savings</p>
              <p className={`text-xl font-bold mt-1 ${avgSavings >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{fmt(avgSavings)}</p>
            </div>
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Best Savings Month</p>
              <p className="text-xl font-bold text-blue-600 mt-1">{bestMonth ? bestMonth.month : '—'}</p>
              {bestMonth && <p className="text-xs text-slate-400">{fmt(bestMonth.savings)} saved</p>}
            </div>
          </div>

          {/* Cumulative savings area chart */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Cumulative Savings Over Time</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="cumSavings" name="Cumulative Savings" stroke="#3b82f6" fill="url(#savGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Monthly savings bar */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Monthly Savings</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="savings" name="Savings" radius={[3, 3, 0, 0]}>
                  {monthly.map((m, i) => (
                    <Cell key={i} fill={m.savings >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Category breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Expense by category */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">Expense Breakdown</h3>
              {expCat.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-6">No expense data</p>
              ) : (
                <div className="space-y-2.5">
                  {expCat.map((item, i) => {
                    const total = expCat.reduce((s, c) => s + c.value, 0)
                    const p = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
                    return (
                      <div key={item.name}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-600 font-medium">{item.name}</span>
                          <span className="text-slate-400">{fmt(item.value)} ({p}%)</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${p}%`, background: COLORS[i % COLORS.length] }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Income by category */}
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">Income Sources</h3>
              {incCat.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-6">No income data</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={incCat}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {incCat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip
                      formatter={(v) => fmt(v)}
                      contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Top single expenses */}
          {topExpenses.length > 0 && (
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">Top Single Expenses</h3>
              <div className="space-y-2">
                {topExpenses.map((t) => (
                  <div key={t.id} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                    <div>
                      <p className="text-sm text-slate-800">{t.description || t.category}</p>
                      <p className="text-xs text-slate-400">{t.category} · {t.date}</p>
                    </div>
                    <span className="text-sm font-semibold text-red-500">{fmt(t.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Portfolio breakdown */}
          {invByType.length > 0 && (
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-700 mb-4">Portfolio by Asset Type</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={invByType}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {invByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip
                    formatter={(v) => fmt(v)}
                    contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  )
}
