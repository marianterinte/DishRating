import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { deleteDish, loadDishes, loadDish } from './dishes.js'

function DishList({ onSelect }) {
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

  if (failed) {
    return (
      <>
        <h2>Dishes</h2>
        <p role="alert">The dishes could not be loaded.</p>
      </>
    )
  }

  if (dishes === null) {
    return (
      <>
        <h2>Dishes</h2>
        <p role="status">Loading dishes.</p>
      </>
    )
  }

  return (
    <>
      <h2>Dishes</h2>
      {deleteError && <p role="alert">{deleteError}</p>}
      {dishes.length === 0 ? (
        <p>No dishes yet.</p>
      ) : (
        <ul>
          {dishes.map(dish => (
            <li key={dish.id}>
              <button
                type="button"
                onClick={() => onSelect(dish.id)}
                style={{ marginRight: '0.5rem' }}
              >
                {dish.name}
              </button>
              <button
                type="button"
                aria-label={`Delete ${dish.name}`}
                disabled={deletingId !== null}
                onClick={() => handleDelete(dish)}
              >
                {deletingId === dish.id ? 'Deleting.' : 'Delete'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function DishDetails({ id, onBack }) {
  const [dish, setDish] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const abort = new AbortController()
    setLoading(true)
    setError('')
    setDish(null)
    loadDish(id, path => fetch(path, { signal: abort.signal }))
      .then(data => {
        if (!abort.signal.aborted) {
          setDish(data)
          setLoading(false)
        }
      })
      .catch(() => {
        if (!abort.signal.aborted) {
          setError('The dish could not be loaded.')
          setLoading(false)
        }
      })
    return () => abort.abort()
  }, [id])

  return (
    <section>
      <button type="button" onClick={onBack} style={{ marginBottom: '1rem' }}>
        Back to list
      </button>
      {loading && <p role="status">Loading dish.</p>}
      {!loading && error && <p role="alert">{error}</p>}
      {!loading && !error && dish && (
        <>
          <h2>{dish.name}</h2>
          <h3>Ingredients</h3>
          {Array.isArray(dish.ingredients) && dish.ingredients.length > 0 ? (
            <ul>
              {dish.ingredients.map((ingredient, index) => (
                <li key={index}>{ingredient}</li>
              ))}
            </ul>
          ) : (
            <p>No ingredients available.</p>
          )}
        </>
      )}
    </section>
  )
}

function App() {
  const [selectedId, setSelectedId] = useState(() => {
    const hash = window.location.hash
    if (hash.startsWith('#/dishes/')) {
      const idPart = hash.slice('#/dishes/'.length)
      const parsed = parseInt(idPart, 10)
      return Number.isNaN(parsed) ? null : parsed
    }
    return null
  })

  useEffect(() => {
    function handleHashChange() {
      const hash = window.location.hash
      if (hash.startsWith('#/dishes/')) {
        const idPart = hash.slice('#/dishes/'.length)
        const parsed = parseInt(idPart, 10)
        setSelectedId(Number.isNaN(parsed) ? null : parsed)
      } else {
        setSelectedId(null)
      }
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function navigateToDish(id) {
    window.location.hash = `#/dishes/${id}`
  }

  function navigateBackToList() {
    window.location.hash = '#/'
  }

  return (
    <main>
      <h1>DishRating</h1>
      {selectedId == null ? (
        <DishList onSelect={navigateToDish} />
      ) : (
        <DishDetails id={selectedId} onBack={navigateBackToList} />
      )}
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
