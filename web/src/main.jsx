import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { deleteDish, loadDish, loadDishes } from './dishes.js'

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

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

  return <main>
    <h1>DishRating</h1>
    <h2>Dishes</h2>
    {deleteError && <p role="alert">{deleteError}</p>}
    {failed ? <p role="alert">The dishes could not be loaded.</p> : dishes === null ? <p role="status">Loading dishes.</p>
      : dishes.length === 0 ? <p>No dishes yet.</p> : <ul>{dishes.map(dish => <li key={dish.id}>
        <a href={`/dishes/${encodeURIComponent(dish.id)}`}>{dish.name}</a>{' '}
        <button type="button" aria-label={`Delete ${dish.name}`} disabled={deletingId !== null} onClick={() => handleDelete(dish)}>
          {deletingId === dish.id ? 'Deleting.' : 'Delete'}
        </button>
      </li>)}</ul>}
  </main>
}

function DishDetails({ id }) {
  const [result, setResult] = useState({ status: 'loading' })

  useEffect(() => {
    const abort = new AbortController()
    loadDish(id, path => fetch(path, { signal: abort.signal })).then(dish => {
      if (!abort.signal.aborted) {
        setResult(dish === null ? { status: 'missing' } : { status: 'loaded', dish })
      }
    }, () => {
      if (!abort.signal.aborted) setResult({ status: 'failed' })
    })
    return () => abort.abort()
  }, [id])

  return <main>
    <h1>DishRating</h1>
    <p><a href="/">Back to the dish list</a></p>
    {result.status === 'loading' && <p role="status">Loading dish.</p>}
    {result.status === 'missing' && <p role="alert">Dish not found.</p>}
    {result.status === 'failed' && <p role="alert">The dish could not be loaded.</p>}
    {result.status === 'loaded' && <>
      <h2>{result.dish.name}</h2>
      {result.dish.id != null && <dl>
        <dt>Dish ID</dt>
        <dd>{result.dish.id}</dd>
      </dl>}
    </>}
  </main>
}

const detailRoute = /^\/dishes\/([^/]+)\/?$/.exec(window.location.pathname)
createRoot(document.getElementById('root')).render(detailRoute ? <DishDetails id={detailRoute[1]} /> : <App />)
