import { useState } from 'react'
import './ProgressBar.css'

interface Category {
  id: number
  name: string
  monthly_limit: number
}

interface ProgressBarProps {
  category: Category
  spent: number
  onUpdate?: (id: number, name: string, monthlyLimit: number) => Promise<void>
}

export function ProgressBar({ category, spent, onUpdate }: ProgressBarProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(category.name)
  const [limit, setLimit] = useState(String(category.monthly_limit))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const percentage = category.monthly_limit > 0
    ? Math.min((spent / category.monthly_limit) * 100, 100)
    : 0
  const isOverBudget = spent > category.monthly_limit
  const remaining = Math.max(category.monthly_limit - spent, 0)

  const cancelEdit = () => {
    setName(category.name)
    setLimit(String(category.monthly_limit))
    setError('')
    setIsEditing(false)
  }

  const saveEdit = async () => {
    if (!onUpdate) return
    const parsedLimit = parseFloat(limit)
    if (!name.trim() || Number.isNaN(parsedLimit) || parsedLimit < 0) {
      setError('Enter a valid category name and limit')
      return
    }

    try {
      setSaving(true)
      setError('')
      await onUpdate(category.id, name.trim(), parsedLimit)
      setIsEditing(false)
    } catch {
      setError('Failed to update category')
    } finally {
      setSaving(false)
    }
  }

  if (isEditing) {
    return (
      <div className="progress-bar-container category-edit-card">
        <div className="category-edit-grid">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="category-edit-input"
            aria-label="Category name"
          />
          <input
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="category-edit-input"
            type="number"
            min="0"
            step="0.01"
            aria-label="Monthly limit"
          />
          <div className="row-actions">
            <button type="button" className="btn-small btn-secondary" onClick={cancelEdit}>
              Cancel
            </button>
            <button type="button" className="btn-small btn-primary-small" onClick={saveEdit} disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
        {error && <p className="inline-error">{error}</p>}
      </div>
    )
  }

  return (
    <div className={`progress-bar-container ${isOverBudget ? 'over-budget-container' : ''}`}>
      <div className="progress-header">
        <span className="category-name">{category.name}</span>
        <div className="progress-header-actions">
          <span className={`progress-amount ${isOverBudget ? 'over-budget' : ''}`}>
            ${spent.toFixed(2)} / ${category.monthly_limit.toFixed(2)}
          </span>
          {onUpdate && (
            <button type="button" className="link-button" onClick={() => setIsEditing(true)}>
              Edit
            </button>
          )}
        </div>
      </div>
      <div className="progress-bar">
        <div
          className={`progress-fill ${isOverBudget ? 'over-budget' : ''}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="progress-footer">
        <span className="remaining">
          {isOverBudget ? (
            <span style={{ color: 'var(--danger)' }}>
              Over by ${(spent - category.monthly_limit).toFixed(2)}
            </span>
          ) : (
            <span>Remaining: ${remaining.toFixed(2)}</span>
          )}
        </span>
        <span className={`percentage ${isOverBudget ? 'over-budget-text' : ''}`}>{percentage.toFixed(0)}%</span>
      </div>
    </div>
  )
}
