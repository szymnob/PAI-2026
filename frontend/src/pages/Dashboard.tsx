import { useEffect, useState, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { categoriesService, transactionsService } from '../services'
import { ProgressBar } from '../components/ProgressBar'
import { ExpenseChart } from '../components/ExpenseChart'
import { TransactionForm } from '../components/TransactionForm'
import { TransactionTable } from '../components/TransactionTable'
import { MonthlyOverview } from '../components/MonthlyOverview'
import './Dashboard.css'
import './DashboardRefined.css'

interface Category {
  id: number
  name: string
  monthly_limit: number
}

interface Transaction {
  id: number
  user_id: number
  category_id: number
  amount: number
  title: string
  date: string
  type: string
  created_at: string
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const SHORT_MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
]

/** Generate key like "2026-06" from a Date */
function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** Get current month key */
function currentMonthKey(): string {
  return monthKey(new Date())
}

export function Dashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryLimit, setNewCategoryLimit] = useState('')
  const [error, setError] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [dateFromFilter, setDateFromFilter] = useState('')
  const [dateToFilter, setDateToFilter] = useState('')
  // Default to current month (will be adjusted after data loads)
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey())

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [catsRes, transRes] = await Promise.all([
        categoriesService.getAll(),
        transactionsService.getAll(),
      ])
      setCategories(catsRes.data)
      setTransactions(transRes.data)
    } catch (err) {
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  // Available months sorted ascending (oldest → newest) + always include current month
  const availableMonths = useMemo(() => {
    const months = new Map<string, string>()

    // Always include the current month so it's navigable even if empty
    const now = new Date()
    const nowKey = monthKey(now)
    months.set(nowKey, `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`)

    transactions.forEach((t) => {
      const d = new Date(t.date)
      const key = monthKey(d)
      const label = `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`
      months.set(key, label)
    })

    // Sort ascending so index-based navigation works (oldest=0, newest=last)
    return Array.from(months.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [transactions])

  // After first data load, auto-select the current month if it has data, otherwise newest
  useEffect(() => {
    if (transactions.length === 0) return
    const now = currentMonthKey()
    const hasCurrentMonth = availableMonths.some(([key]) => key === now)
    if (hasCurrentMonth) {
      setSelectedMonth(now)
    } else {
      // Select newest month
      setSelectedMonth(availableMonths[availableMonths.length - 1]?.[0] || 'all')
    }
    // Only run on first data load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions.length > 0])

  // Current index in the month list (-1 means "all")
  const currentMonthIndex = useMemo(() => {
    if (selectedMonth === 'all') return -1
    return availableMonths.findIndex(([key]) => key === selectedMonth)
  }, [selectedMonth, availableMonths])

  // Navigation helpers
  const canGoPrev = currentMonthIndex > 0 // can go to older month (or if "all", no prev)
  const canGoNext = selectedMonth === 'all'
    ? false
    : currentMonthIndex < availableMonths.length - 1

  const goToPrevMonth = useCallback(() => {
    if (selectedMonth === 'all' && availableMonths.length > 0) {
      // From "all" go to newest month
      setSelectedMonth(availableMonths[availableMonths.length - 1][0])
    } else if (currentMonthIndex > 0) {
      setSelectedMonth(availableMonths[currentMonthIndex - 1][0])
    }
  }, [selectedMonth, currentMonthIndex, availableMonths])

  const goToNextMonth = useCallback(() => {
    if (currentMonthIndex >= 0 && currentMonthIndex < availableMonths.length - 1) {
      setSelectedMonth(availableMonths[currentMonthIndex + 1][0])
    }
  }, [currentMonthIndex, availableMonths])

  const goToAll = useCallback(() => {
    setSelectedMonth('all')
  }, [])

  // Get display label for the selected month
  const selectedMonthLabel = useMemo(() => {
    if (selectedMonth === 'all') return 'All Months'
    const found = availableMonths.find(([key]) => key === selectedMonth)
    return found ? found[1] : 'All Months'
  }, [selectedMonth, availableMonths])

  // Short label for the badge (e.g. "Jun 2026")
  const selectedMonthShortLabel = useMemo(() => {
    if (selectedMonth === 'all') return 'ALL'
    const parts = selectedMonth.split('-')
    const monthIdx = parseInt(parts[1]) - 1
    return `${SHORT_MONTH_NAMES[monthIdx]} ${parts[0]}`
  }, [selectedMonth])

  // Filter transactions by selected month and table controls
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.date)
      const key = monthKey(d)
      const isSelectedMonth = selectedMonth === 'all' || key === selectedMonth
      const isSelectedCategory = categoryFilter === 'all' || t.category_id === parseInt(categoryFilter)
      const isSelectedType = typeFilter === 'all' || t.type === typeFilter
      const transactionDate = t.date.split('T')[0]
      const isAfterStart = !dateFromFilter || transactionDate >= dateFromFilter
      const isBeforeEnd = !dateToFilter || transactionDate <= dateToFilter

      return isSelectedMonth && isSelectedCategory && isSelectedType && isAfterStart && isBeforeEnd
    })
  }, [transactions, selectedMonth, categoryFilter, typeFilter, dateFromFilter, dateToFilter])

  const monthComparison = useMemo(() => {
    const baseKey = selectedMonth === 'all' ? currentMonthKey() : selectedMonth
    const [year, month] = baseKey.split('-').map(Number)
    const previousDate = new Date(year, month - 2, 1)
    const previousKey = monthKey(previousDate)

    const summarizeMonth = (key: string) => {
      const monthTransactions = transactions.filter((t) => monthKey(new Date(t.date)) === key)
      const income = monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0)
      const expense = monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)

      return {
        income,
        expense,
        balance: income - expense,
        count: monthTransactions.length,
      }
    }

    const current = summarizeMonth(baseKey)
    const previous = summarizeMonth(previousKey)
    const currentLabel = availableMonths.find(([key]) => key === baseKey)?.[1] || selectedMonthLabel
    const previousLabel = `${MONTH_NAMES[previousDate.getMonth()]} ${previousDate.getFullYear()}`

    return {
      current,
      previous,
      currentLabel,
      previousLabel,
      balanceDiff: current.balance - previous.balance,
      expenseDiff: current.expense - previous.expense,
    }
  }, [transactions, selectedMonth, availableMonths, selectedMonthLabel])

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      await categoriesService.create(newCategoryName, parseFloat(newCategoryLimit))
      setNewCategoryName('')
      setNewCategoryLimit('')
      loadData()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create category')
    }
  }

  const handleUpdateCategory = async (id: number, name: string, monthlyLimit: number) => {
    await categoriesService.update(id, name, monthlyLimit)
    await loadData()
  }

  // After adding a transaction, reload data and the month list will auto-update
  const handleTransactionSuccess = useCallback(() => {
    loadData()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const calculateCategorySpent = (categoryId: number) => {
    return filteredTransactions
      .filter((t) => t.category_id === categoryId && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
  }

  const totalIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpense
  const transactionCount = filteredTransactions.length
  const resetFilters = () => {
    setCategoryFilter('all')
    setTypeFilter('all')
    setDateFromFilter('')
    setDateToFilter('')
  }

  if (loading) {
    return <div className="dashboard loading">Loading...</div>
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>💰 FinFlow Dashboard</h1>
          <p className="user-info">Welcome, {user?.email}</p>
        </div>
        <div className="header-right">
          {/* Month Navigator */}
          <div className="month-navigator">
            <button
              className="month-nav-btn"
              onClick={goToPrevMonth}
              disabled={!canGoPrev && selectedMonth !== 'all'}
              title="Previous month"
            >
              ◀
            </button>

            <button className="month-nav-label" onClick={goToAll} title="Show all months">
              <span className="month-nav-icon">📅</span>
              <span className="month-nav-text">{selectedMonthLabel}</span>
              {selectedMonth !== 'all' && (
                <span className="month-nav-badge">{selectedMonthShortLabel}</span>
              )}
            </button>

            <button
              className="month-nav-btn"
              onClick={goToNextMonth}
              disabled={!canGoNext}
              title="Next month"
            >
              ▶
            </button>
          </div>

          <button className="btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-container">
        {error && <div className="error-message">{error}</div>}

        {/* Month quick-switch pills */}
        <div className="month-pills">
          <button
            className={`month-pill ${selectedMonth === 'all' ? 'active' : ''}`}
            onClick={goToAll}
          >
            All
          </button>
          {availableMonths.map(([key]) => {
            const parts = key.split('-')
            const shortLabel = `${SHORT_MONTH_NAMES[parseInt(parts[1]) - 1]} ${parts[0]}`
            return (
              <button
                key={key}
                className={`month-pill ${selectedMonth === key ? 'active' : ''}`}
                onClick={() => setSelectedMonth(key)}
              >
                {shortLabel}
              </button>
            )
          })}
        </div>

        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-icon">📈</div>
            <div className="summary-label">Total Income</div>
            <div className="summary-value income">${totalIncome.toFixed(2)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-icon">📉</div>
            <div className="summary-label">Total Expenses</div>
            <div className="summary-value expense">${totalExpense.toFixed(2)}</div>
          </div>
          <div className="summary-card">
            <div className="summary-icon">💎</div>
            <div className="summary-label">Balance</div>
            <div className={`summary-value ${balance >= 0 ? 'positive' : 'negative'}`}>
              ${balance.toFixed(2)}
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon">📊</div>
            <div className="summary-label">Transactions</div>
            <div className="summary-value">{transactionCount}</div>
          </div>
        </div>

        <div className="comparison-card">
          <div>
            <span className="comparison-eyebrow">Month comparison</span>
            <h2>{monthComparison.currentLabel} vs {monthComparison.previousLabel}</h2>
          </div>
          <div className="comparison-grid">
            <div>
              <span className="comparison-label">Balance change</span>
              <strong className={monthComparison.balanceDiff >= 0 ? 'positive' : 'negative'}>
                {monthComparison.balanceDiff >= 0 ? '+' : ''}${monthComparison.balanceDiff.toFixed(2)}
              </strong>
            </div>
            <div>
              <span className="comparison-label">Expense change</span>
              <strong className={monthComparison.expenseDiff <= 0 ? 'positive' : 'negative'}>
                {monthComparison.expenseDiff >= 0 ? '+' : ''}${monthComparison.expenseDiff.toFixed(2)}
              </strong>
            </div>
            <div>
              <span className="comparison-label">Transactions</span>
              <strong>{monthComparison.current.count} / {monthComparison.previous.count}</strong>
            </div>
          </div>
        </div>

        {/* Monthly Overview - Bar Chart (always shows all months) */}
        <MonthlyOverview transactions={transactions} />

        <div className="dashboard-grid">
          <div className="section">
            <h2>
              {selectedMonth === 'all' ? 'Budget Status' : 'Monthly Budget Status'}
            </h2>
            {categories.length === 0 ? (
              <p className="empty-text">No categories yet. Create one below!</p>
            ) : (
              categories.map((cat) => (
                <ProgressBar
                  key={cat.id}
                  category={cat}
                  spent={calculateCategorySpent(cat.id)}
                  onUpdate={handleUpdateCategory}
                />
              ))
            )}

            <div className="create-category">
              <h3>Create Category</h3>
              <form onSubmit={handleCreateCategory} className="category-form">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Category name"
                  required
                />
                <input
                  type="number"
                  value={newCategoryLimit}
                  onChange={(e) => setNewCategoryLimit(e.target.value)}
                  placeholder="Monthly limit"
                  step="0.01"
                  min="0"
                  required
                />
                <button type="submit" className="btn-primary">
                  Add Category
                </button>
              </form>
            </div>
          </div>

          <div className="section">
            <ExpenseChart transactions={filteredTransactions} categories={categories} />
          </div>
        </div>

        <TransactionForm categories={categories} onSuccess={handleTransactionSuccess} />
        <div className="filters-card">
          <div className="filters-header">
            <div>
              <h3>Transaction filters</h3>
              <p>Narrow the list by category, type or date range.</p>
            </div>
            <button type="button" className="link-button" onClick={resetFilters}>
              Reset filters
            </button>
          </div>
          <div className="filters-grid">
            <label>
              Category
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="all">All categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Type
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>
            <label>
              From
              <input type="date" value={dateFromFilter} onChange={(e) => setDateFromFilter(e.target.value)} />
            </label>
            <label>
              To
              <input type="date" value={dateToFilter} onChange={(e) => setDateToFilter(e.target.value)} />
            </label>
          </div>
        </div>
        <TransactionTable
          transactions={filteredTransactions}
          categories={categories}
          onChange={handleTransactionSuccess}
        />
      </div>
    </div>
  )
}
