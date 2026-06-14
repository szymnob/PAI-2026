import { useMemo, useState } from 'react'
import { transactionsService } from '../services'
import './TransactionTable.css'

interface Transaction {
  id: number
  category_id: number
  amount: number
  title: string
  date: string
  type: string
}

interface Category {
  id: number
  name: string
}

interface TransactionTableProps {
  transactions: Transaction[]
  categories: Category[]
  onChange: () => void
}

interface GroupedMonth {
  key: string
  label: string
  transactions: Transaction[]
}

interface EditingTransaction {
  id: number
  category_id: number
  amount: string
  title: string
  date: string
  type: string
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

export function TransactionTable({ transactions, categories, onChange }: TransactionTableProps) {
  const [editing, setEditing] = useState<EditingTransaction | null>(null)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const getCategoryName = (categoryId: number) => {
    return categories.find((c) => c.id === categoryId)?.name || 'Unknown'
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return

    try {
      await transactionsService.delete(id)
      onChange()
    } catch {
      alert('Failed to delete transaction')
    }
  }

  const startEdit = (transaction: Transaction) => {
    setError('')
    setEditing({
      id: transaction.id,
      category_id: transaction.category_id,
      amount: String(transaction.amount),
      title: transaction.title,
      date: transaction.date.split('T')[0],
      type: transaction.type,
    })
  }

  const saveEdit = async () => {
    if (!editing) return

    const parsedAmount = parseFloat(editing.amount)
    if (!editing.title.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid description and amount')
      return
    }

    try {
      setSavingId(editing.id)
      setError('')
      await transactionsService.update(
        editing.id,
        editing.category_id,
        parsedAmount,
        editing.title.trim(),
        editing.date,
        editing.type
      )
      setEditing(null)
      onChange()
    } catch {
      setError('Failed to update transaction')
    } finally {
      setSavingId(null)
    }
  }

  const groupedByMonth = useMemo(() => {
    const groups = new Map<string, GroupedMonth>()

    transactions.forEach((t) => {
      const d = new Date(t.date)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const label = `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`

      if (!groups.has(key)) {
        groups.set(key, { key, label, transactions: [] })
      }
      groups.get(key)!.transactions.push(t)
    })

    const sorted = Array.from(groups.values()).sort((a, b) => b.key.localeCompare(a.key))
    sorted.forEach((g) => {
      g.transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    })

    return sorted
  }, [transactions])

  if (transactions.length === 0) {
    return (
      <div className="table-container">
        <h3>Transaction History</h3>
        <p className="empty-message">No transactions match the current filters</p>
      </div>
    )
  }

  return (
    <div className="table-container">
      <h3>Transaction History</h3>
      {error && <div className="error-message">{error}</div>}

      {groupedByMonth.map((group) => {
        const monthIncome = group.transactions
          .filter((t) => t.type === 'income')
          .reduce((s, t) => s + t.amount, 0)
        const monthExpense = group.transactions
          .filter((t) => t.type === 'expense')
          .reduce((s, t) => s + t.amount, 0)

        return (
          <div key={group.key} className="month-group">
            <div className="month-group-header">
              <span className="month-group-title">{group.label}</span>
              <div className="month-group-stats">
                <span className="month-stat income">+${monthIncome.toFixed(2)}</span>
                <span className="month-stat expense">-${monthExpense.toFixed(2)}</span>
                <span className="month-stat count">{group.transactions.length} txns</span>
              </div>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {group.transactions.map((transaction) => (
                    editing?.id === transaction.id ? (
                      <tr key={transaction.id} className="editing-row">
                        <td>
                          <input
                            type="date"
                            value={editing.date}
                            onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                            className="table-input"
                          />
                        </td>
                        <td>
                          <input
                            value={editing.title}
                            onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                            className="table-input"
                          />
                        </td>
                        <td>
                          <select
                            value={editing.category_id}
                            onChange={(e) => setEditing({ ...editing, category_id: parseInt(e.target.value) })}
                            className="table-input"
                          >
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <select
                            value={editing.type}
                            onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                            className="table-input"
                          >
                            <option value="expense">expense</option>
                            <option value="income">income</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={editing.amount}
                            onChange={(e) => setEditing({ ...editing, amount: e.target.value })}
                            className="table-input amount-input"
                          />
                        </td>
                        <td>
                          <div className="row-actions">
                            <button type="button" className="btn-small btn-secondary" onClick={() => setEditing(null)}>
                              Cancel
                            </button>
                            <button
                              type="button"
                              className="btn-small btn-primary-small"
                              onClick={saveEdit}
                              disabled={savingId === transaction.id}
                            >
                              {savingId === transaction.id ? 'Saving...' : 'Save'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={transaction.id}>
                        <td>{new Date(transaction.date).toLocaleDateString()}</td>
                        <td>{transaction.title}</td>
                        <td>{getCategoryName(transaction.category_id)}</td>
                        <td>
                          <span className={`badge badge-${transaction.type}`}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className={transaction.type === 'expense' ? 'amount-expense' : 'amount-income'}>
                          {transaction.type === 'expense' ? '-' : '+'}${transaction.amount.toFixed(2)}
                        </td>
                        <td>
                          <div className="row-actions">
                            <button type="button" className="link-button" onClick={() => startEdit(transaction)}>
                              Edit
                            </button>
                            <button type="button" className="btn-delete" onClick={() => handleDelete(transaction.id)}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
