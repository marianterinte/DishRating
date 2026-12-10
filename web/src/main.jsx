import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { loadDishes } from './dishes.js'

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    const abort = new AbortController()
    loadDishes(path => fetch(path, { signal: abort.signal })).then(setDishes, () => {
      if (!abort.signal.aborted) setFailed(true)
    })
    return () => abort.abort()
  }, [])

  async function deleteDish(id) {
    setDeleting(true)
    setDeleteError(null)
    let deleted = false
    try {
      const response = await fetch(`/api/dishes/${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (response.status !== 204) throw new Error('Deletion failed.')
      deleted = true
      setDishes(await loadDishes())
    } catch {
      if (deleted) {
        setDishes(current => current.filter(dish => dish.id !== id))
        setDeleteError('The dish was deleted, but the list could not be refreshed.')
      } else {
        setDeleteError('The dish could not be deleted.')
      }
    } finally {
      setDeleting(false)
    }
  }

  return <main>
    <h1>DishRating</h1>
    <h2>Dishes</h2>
    {deleteError && <p role="alert">{deleteError}</p>}
    {failed ? <p role="alert">The dishes could not be loaded.</p> : dishes === null ? <p role="status">Loading dishes.</p>
      : dishes.length === 0 ? <p>No dishes yet.</p> : <ul>{dishes.map(dish => <li key={dish.id}>
        {dish.name}{' '}
        <button type="button" disabled={deleting} onClick={() => deleteDish(dish.id)}>Delete</button>
      </li>)}</ul>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
