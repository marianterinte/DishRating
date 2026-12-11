import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { deleteDish, loadDishes, likeDish } from './dishes.js'

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [likeError, setLikeError] = useState('')
  const [likingIds, setLikingIds] = useState(new Set())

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

  async function handleLike(dish) {
    setLikeError('')
    setLikingIds(prev => new Set(prev).add(dish.id))
    const previousLikes = dish.likes

    setDishes(current =>
      current.map(item =>
        item.id === dish.id ? { ...item, likes: item.likes + 1 } : item
      )
    )

    try {
      const updated = await likeDish(dish.id)
      setDishes(current =>
        current.map(item =>
          item.id === dish.id ? { ...item, likes: updated.likes } : item
        )
      )
    } catch {
      setDishes(current =>
        current.map(item =>
          item.id === dish.id ? { ...item, likes: previousLikes } : item
        )
      )
      setLikeError(`Could not like ${dish.name}.`)
    } finally {
      setLikingIds(prev => {
        const next = new Set(prev)
        next.delete(dish.id)
        return next
      })
    }
  }

  return <main>
    <h1>DishRating</h1>
    <h2>Dishes</h2>
    {deleteError && <p role="alert">{deleteError}</p>}
    {likeError && <p role="alert">{likeError}</p>}
    {failed ? <p role="alert">The dishes could not be loaded.</p> : dishes === null ? <p role="status">Loading dishes.</p>
      : dishes.length === 0 ? <p>No dishes yet.</p> : <ul>{dishes.map(dish => <li key={dish.id}>
        {dish.name}{' '}
        <span>Likes: {typeof dish.likes === 'number' ? dish.likes : 0}</span>{' '}
        <button
          type="button"
          aria-label={`Like ${dish.name}`}
          onClick={() => handleLike(dish)}
          disabled={likingIds.has(dish.id) || deletingId !== null}
        >
          {likingIds.has(dish.id) ? 'Liking.' : 'Like'}
        </button>{' '}
        <button type="button" aria-label={`Delete ${dish.name}`} disabled={deletingId !== null} onClick={() => handleDelete(dish)}>
          {deletingId === dish.id ? 'Deleting.' : 'Delete'}
        </button>
      </li>)}
    </ul>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
