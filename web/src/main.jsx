import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createDish, deleteDish, loadDishes } from './dishes.js'

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [newDishName, setNewDishName] = useState('')
  const [newDishError, setNewDishError] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    const abort = new AbortController()
    loadDishes(path => fetch(path, { signal: abort.signal })).then(setDishes, () => {
      if (!abort.signal.aborted) setFailed(true)
    })
    return () => abort.abort()
  }, [])

  async function handleDelete(dish) {
    setDeletingId(dish.id)
    setDeleteError('')
    try {
      await deleteDish(dish.id)
      setDishes(current => current.filter(item => item.id !== dish.id))
    } catch {
      setDeleteError(`Could not delete ${dish.name}.`)
    } finally {
      setDeletingId(null)
    }
  }

  async function handleCreate(event) {
    event.preventDefault()
    setNewDishError('')
    const trimmed = newDishName.trim()
    if (!trimmed) {
      setNewDishError('Please enter a dish name.')
      return
    }
    setCreating(true)
    try {
      const created = await createDish(trimmed)
      setDishes(current => (current ? [...current, created] : [created]))
      setNewDishName('')
    } catch (error) {
      setNewDishError(error?.message || 'Could not add the dish.')
    } finally {
      setCreating(false)
    }
  }

  return <main>
    <h1>DishRating</h1>
    <section aria-labelledby="new-dish-heading">
      <h2 id="new-dish-heading">Add a new dish</h2>
      {newDishError && <p role="alert">{newDishError}</p>}
      <form onSubmit={handleCreate}>
        <label>
          Dish name
          <input
            type="text"
            value={newDishName}
            onChange={event => setNewDishName(event.target.value)}
            disabled={creating}
          />
        </label>
        <button type="submit" disabled={creating}>
          {creating ? 'Adding.' : 'Add dish'}
        </button>
      </form>
    </section>
    <h2>Dishes</h2>
    {deleteError && <p role="alert">{deleteError}</p>}
    {failed ? <p role="alert">The dishes could not be loaded.</p> : dishes === null ? <p role="status">Loading dishes.</p>
      : dishes.length === 0 ? <p>No dishes yet.</p> : <ul>{dishes.map(dish => <li key={dish.id}>
        {dish.name}{' '}
        <button type="button" aria-label={`Delete ${dish.name}`} disabled={deletingId !== null} onClick={() => handleDelete(dish)}>
          {deletingId === dish.id ? 'Deleting.' : 'Delete'}
        </button>
      </li>)}
      </ul>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
