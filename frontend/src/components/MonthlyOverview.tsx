import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import './MonthlyOverview.css'

interface Transaction {
  id: number
  category_id: number
  amount: number
  title: string
  date: string
  type: string
}

interface MonthlyOverviewProps {
  transactions: Transaction[]
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
]

interface MonthData {
  month: string
  fullMonth: string
  income: number
  expense: number
  balance: number
  sortKey: string
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const income = payload.find((p: any) => p.dataKey === 'income')?.value || 0
    const expense = payload.find((p: any) => p.dataKey === 'expense')?.value || 0
    const balance = income - expense
    return (
      <div className="monthly-tooltip">
        <p className="monthly-tooltip-title">{label}</p>
        <div className="monthly-tooltip-row">
          <span className="monthly-tooltip-dot" style={{ background: '#10b981' }} />
          <span>Income:</span>
          <span className="monthly-tooltip-value income">${income.toFixed(2)}</span>
        </div>
        <div className="monthly-tooltip-row">
          <span className="monthly-tooltip-dot" style={{ background: '#ef4444' }} />
          <span>Expenses:</span>
          <span className="monthly-tooltip-value expense">${expense.toFixed(2)}</span>
        </div>
        <div className="monthly-tooltip-divider" />
        <div className="monthly-tooltip-row">
          <span>Balance:</span>
          <span className={`monthly-tooltip-value ${balance >= 0 ? 'income' : 'expense'}`}>
            ${balance.toFixed(2)}
          </span>
        </div>
      </div>
    )
  }
  return null
}

export function MonthlyOverview({ transactions }: MonthlyOverviewProps) {
  const monthlyData: MonthData[] = transactions.reduce((acc, t) => {
    const d = new Date(t.date)
    const monthIdx = d.getMonth()
    const year = d.getFullYear()
    const sortKey = `${year}-${String(monthIdx).padStart(2, '0')}`
    const monthLabel = `${SHORT_MONTHS[monthIdx]} ${year}`
    const fullMonth = `${MONTH_NAMES[monthIdx]} ${year}`

    let existing = acc.find((m) => m.sortKey === sortKey)
    if (!existing) {
      existing = { month: monthLabel, fullMonth, income: 0, expense: 0, balance: 0, sortKey }
      acc.push(existing)
    }

    if (t.type === 'income') {
      existing.income += t.amount
    } else {
      existing.expense += t.amount
    }
    existing.balance = existing.income - existing.expense
    return acc
  }, [] as MonthData[])

  monthlyData.sort((a, b) => a.sortKey.localeCompare(b.sortKey))

  if (monthlyData.length === 0) {
    return (
      <div className="monthly-overview empty">
        <p>No transaction data available</p>
      </div>
    )
  }

  return (
    <div className="monthly-overview">
      <h2>Monthly Overview</h2>

      <div className="monthly-chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData} barGap={4} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 500 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend
              verticalAlign="top"
              iconType="circle"
              iconSize={10}
              formatter={(value: string) => (
                <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500, textTransform: 'capitalize' }}>
                  {value}
                </span>
              )}
            />
            <Bar dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} name="Income" />
            <Bar dataKey="expense" fill="#ef4444" radius={[6, 6, 0, 0]} name="Expenses" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="monthly-summary-table">
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th>Income</th>
              <th>Expenses</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {monthlyData.map((m) => (
              <tr key={m.sortKey}>
                <td className="month-name">{m.fullMonth}</td>
                <td className="amount-income">${m.income.toFixed(2)}</td>
                <td className="amount-expense">${m.expense.toFixed(2)}</td>
                <td className={m.balance >= 0 ? 'amount-income' : 'amount-expense'}>
                  {m.balance >= 0 ? '+' : ''}${m.balance.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
