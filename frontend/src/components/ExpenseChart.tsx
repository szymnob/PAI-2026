import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts'
import './ExpenseChart.css'

interface Transaction {
  id: number
  category_id: number
  amount: number
  type: string
}

interface Category {
  id: number
  name: string
}

interface ExpenseChartProps {
  transactions: Transaction[]
  categories: Category[]
}

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30b0fe']

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0]
    return (
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '10px',
        padding: '12px 16px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      }}>
        <p style={{ margin: 0, color: data.payload.fill, fontWeight: 700, fontSize: '0.95rem' }}>
          {data.name}
        </p>
        <p style={{ margin: '4px 0 0', color: '#e2e8f0', fontSize: '1.1rem', fontWeight: 600 }}>
          ${data.value.toFixed(2)}
        </p>
      </div>
    )
  }
  return null
}

export function ExpenseChart({ transactions, categories }: ExpenseChartProps) {
  const expenseData = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      const category = categories.find((c) => c.id === t.category_id)
      const existing = acc.find((item) => item.name === category?.name)
      if (existing) {
        existing.value += t.amount
      } else if (category) {
        acc.push({ name: category.name, value: t.amount })
      }
      return acc
    }, [] as { name: string; value: number }[])

  if (expenseData.length === 0) {
    return (
      <div className="chart-container empty">
        <p>No expense data to display</p>
      </div>
    )
  }

  const total = expenseData.reduce((s, d) => s + d.value, 0)

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    if (percent < 0.05) return null
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)
    return (
      <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
        fontSize={12} fontWeight={700}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    )
  }

  return (
    <div className="chart-container">
      <h3>Expenses by Category</h3>
      <div className="chart-total">
        <span className="chart-total-label">Total</span>
        <span className="chart-total-value">${total.toFixed(2)}</span>
      </div>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={expenseData}
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={110}
            label={renderCustomLabel}
            labelLine={false}
            fill="#8884d8"
            dataKey="value"
            stroke="rgba(11, 15, 25, 0.6)"
            strokeWidth={2}
          >
            {expenseData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={10}
            formatter={(value: string) => (
              <span style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 500 }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
