import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API = 'http://127.0.0.1:8000'

const emptyExpense = {
  title: '',
  amount: '',
  category_id: '',
  description: '',
  is_recurring: false,
  show: true,
}

function App() {
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyExpense)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [expenseResult, categoryResult] = await Promise.all([
        fetch(`${API}/expenses/`),
        fetch(`${API}/categories/`),
      ])
      if (!expenseResult.ok || !categoryResult.ok) throw new Error('Could not load data')
      setExpenses(await expenseResult.json())
      setCategories(await categoryResult.json())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { load() }, [])

  const categoryName = (id) => categories.find((item) => item.id === id)?.name || 'Other'

  const visibleExpenses = useMemo(() => expenses.filter((expense) => {
    const matchesSearch = `${expense.title} ${expense.description || ''}`
      .toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || expense.category_id === Number(categoryFilter)
    return matchesSearch && matchesCategory
  }), [expenses, search, categoryFilter])

  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
  const recurring = expenses.filter((expense) => expense.is_recurring)
    .reduce((sum, expense) => sum + Number(expense.amount), 0)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyExpense, category_id: categories[0]?.id || '' })
    setModalOpen(true)
  }

  const openEdit = (expense) => {
    setEditing(expense)
    setForm({
      title: expense.title,
      amount: expense.amount,
      category_id: expense.category_id,
      description: expense.description || '',
      is_recurring: expense.is_recurring,
      show: expense.show,
    })
    setModalOpen(true)
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const payload = { ...form, amount: Number(form.amount), category_id: Number(form.category_id) }
    try {
      const response = await fetch(`${API}/expenses/${editing ? `${editing.id}` : ''}`, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail?.[0]?.msg || 'Could not save expense')
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const removeExpense = async (id) => {
    if (!window.confirm('Delete this expense?')) return
    try {
      const response = await fetch(`${API}/expenses/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Could not delete expense')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const formatDate = (date) => date
    ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
    : 'No date'

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">₹</span><span>PaisaTrack</span></div>
        <nav>
          <button className="nav-item active"><span>▦</span> Overview</button>
          <button className="nav-item"><span>≡</span> Transactions</button>
          <button className="nav-item"><span>◷</span> Recurring</button>
        </nav>
        <button className="add-button" onClick={openCreate}>＋ Add expense</button>
      </aside>

      <main>
        <header>
          <div>
            <p className="eyebrow">Personal finance</p>
            <h1>Expense overview</h1>
          </div>
          <button className="mobile-add" onClick={openCreate}>＋ Add</button>
        </header>

        {error && <div className="alert">{error}<button onClick={() => setError('')}>×</button></div>}

        <section className="stats">
          <article className="stat-card primary">
            <span className="stat-label">Total expenses</span>
            <strong>₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
            <small>{expenses.length} transactions</small>
          </article>
          <article className="stat-card">
            <span className="stat-label">Monthly recurring</span>
            <strong>₹{recurring.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
            <small>{expenses.filter((item) => item.is_recurring).length} active bills</small>
          </article>
          <article className="stat-card">
            <span className="stat-label">Categories</span>
            <strong>{new Set(expenses.map((item) => item.category_id)).size}</strong>
            <small>Used across all spending</small>
          </article>
        </section>

        <section className="transactions">
          <div className="section-heading">
            <h2>Recent transactions</h2>
            <div className="filters">
              <input
                type="search"
                placeholder="Search expenses..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-wrap">
            {visibleExpenses.length ? (
              <table>
                <thead>
                  <tr><th>Expense</th><th>Category</th><th>Date</th><th>Amount</th><th></th></tr>
                </thead>
                <tbody>
                  {visibleExpenses.map((expense) => (
                    <tr key={expense.id}>
                      <td>
                        <div className="expense-name">
                          <span className="expense-icon">{categoryName(expense.category_id).charAt(0)}</span>
                          <div><strong>{expense.title}</strong><small>{expense.description || 'No description'}</small></div>
                        </div>
                      </td>
                      <td><span className="category-pill">{categoryName(expense.category_id)}</span></td>
                      <td>{formatDate(expense.date)}</td>
                      <td className="amount">₹{Number(expense.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td>
                        <div className="row-actions">
                          <button onClick={() => openEdit(expense)} title="Edit">✎</button>
                          <button onClick={() => removeExpense(expense.id)} title="Delete">⌫</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty">
                <span>◎</span>
                <h3>No expenses found</h3>
                <p>Add your first expense or adjust the filters.</p>
                <button onClick={openCreate}>Add expense</button>
              </div>
            )}
          </div>
        </section>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <div className="modal">
            <div className="modal-head">
              <div><p className="eyebrow">{editing ? 'Update details' : 'New transaction'}</p><h2>{editing ? 'Edit expense' : 'Add expense'}</h2></div>
              <button className="close" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <form onSubmit={submit}>
              <label>Title<input required maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Grocery shopping" /></label>
              <div className="form-grid">
                <label>Amount (₹)<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" /></label>
                <label>Category
                  <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                    <option value="">Select category</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </label>
              </div>
              <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional note" /></label>
              <label className="check"><input type="checkbox" checked={form.is_recurring} onChange={(e) => setForm({ ...form, is_recurring: e.target.checked })} /><span>Recurring expense</span></label>
              <div className="modal-actions">
                <button type="button" className="cancel" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="save">{editing ? 'Save changes' : 'Add expense'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
