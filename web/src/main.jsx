import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { deleteDish, loadDishes } from './dishes.js'

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (dishes !== null || failed) return

    const abort = new AbortController()
    loadDishes(path => fetch(path, { signal: abort.signal }))
      .then(setDishes, () => {
        if (!abort.signal.aborted) setFailed(true)
      })
    return () => abort.abort()
  }, [dishes, failed])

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

  return <main>
    <h1>DishRating</h1>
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
