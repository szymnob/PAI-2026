import { useState, useEffect } from 'react'
import { transactionsService } from '../services'
import './TransactionForm.css'

interface Category {
  id: number
  name: string
}

interface TransactionFormProps {
  categories: Category[]
  onSuccess: () => void
}

export function TransactionForm({ categories, onSuccess }: TransactionFormProps) {
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id || 0)
  const [amount, setAmount] = useState('')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [type, setType] = useState('expense')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (categories.length > 0 && categoryId === 0) {
      setCategoryId(categories[0].id)
    }
  }, [categories, categoryId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await transactionsService.create(
        categoryId,
        parseFloat(amount),
        title,
        date,
        type
      )
      setCategoryId(categories[0]?.id || 0)
      setAmount('')
      setTitle('')
      setDate(new Date().toISOString().split('T')[0])
      setType('expense')
      onSuccess()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create transaction')
    } finally {
      setLoading(false)
    }
  }

  if (categories.length === 0) {
    return (
      <div className="form-container">
        <p className="warning">Please create a category first</p>
      </div>
    )
  }

  return (
    <div className="form-container">
      <h3>Add Transaction</h3>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="type">Type</label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="form-control"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(parseInt(e.target.value))}
              className="form-control"
              required
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">Description</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Weekly shopping"
              className="form-control"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="amount">Amount ($)</label>
            <input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="form-control"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="form-control"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Adding...' : 'Add Transaction'}
        </button>
      </form>
    </div>
  )
}
