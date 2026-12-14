import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { loadDishes, createDish, deleteDish } from './dishes.js'

function StarRating({ value, onChange, 'aria-label': ariaLabel }) {
  const [hover, setHover] = useState(null)

  const displayValue = hover ?? value

  const stars = []
  for (let i = 1; i <= 5; i++) {
    const filled = displayValue >= i
    stars.push(
      <button
        key={i}
        type="button"
        onClick={() => onChange(i)}
        onMouseEnter={() => setHover(i)}
        onMouseLeave={() => setHover(null)}
        aria-label={`${i} star${i === 1 ? '' : 's'}`}
        style={{
          cursor: 'pointer',
          background: 'none',
          border: 'none',
          padding: 0,
          color: filled ? '#f5b301' : '#ccc',
          fontSize: '1.2rem',
        }}
      >
        ?
      </button>
    )
  }

  return (
    <div aria-label={ariaLabel} role="img">
      {stars}
    </div>
  )
}

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [ratingError, setRatingError] = useState(null)
  const [newDishName, setNewDishName] = useState('')
  const [createError, setCreateError] = useState(null)
  const [isCreating, setIsCreating] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    const abort = new AbortController()
    loadDishes(path => fetch(path, { signal: abort.signal })).then(setDishes, () => {
      if (!abort.signal.aborted) setFailed(true)
    })
    return () => abort.abort()
  }, [])

  async function handleRatingChange(dishId, rating) {
    setRatingError(null)
    try {
      const response = await fetch(`/api/dishes/${dishId}/rating`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rating }),
      })
      if (!response.ok) {
        let message = 'The rating could not be saved.'
        try {
          const data = await response.json()
          if (data && typeof data.error === 'string') {
            message = data.error
          }
        } catch {
          // ignore JSON parse errors
        }
        setRatingError(message)
        return
      }
      const updated = await response.json()
      setDishes(current =>
        current.map(dish =>
          dish.id === dishId ? { ...dish, rating: updated.rating } : dish
        )
      )
    } catch {
      setRatingError('The rating could not be saved.')
    }
  }

  async function handleAddDish(event) {
    event.preventDefault()
    const trimmed = newDishName.trim()
    if (!trimmed) {
      setCreateError('Dish name is required.')
      return
    }
    setCreateError(null)
    setIsCreating(true)
    try {
      const created = await createDish(trimmed)
      setDishes(current => (current ? [...current, created] : [created]))
      setNewDishName('')
    } catch (error) {
      setCreateError(error?.message || 'The dish could not be created.')
    } finally {
      setIsCreating(false)
    }
  }

  async function handleDeleteDish(id) {
    setDeleteError(null)
    try {
      await deleteDish(id)
      setDishes(current => current.filter(dish => dish.id !== id))
    } catch (error) {
      setDeleteError(error?.message || 'The dish could not be deleted.')
    }
  }

  return <main>
    <h1>DishRating</h1>
    <h2>Dishes</h2>
    <form onSubmit={handleAddDish} style={{ marginBottom: '1rem' }}>
      <label>
        Dish name{' '}
        <input
          type="text"
          value={newDishName}
          onChange={event => setNewDishName(event.target.value)}
        />
      </label>{' '}
      <button type="submit" disabled={isCreating}>
        {isCreating ? 'Adding.' : 'Add Dish'}
      </button>
      {createError && <p role="alert">{createError}</p>}
    </form>
    {failed ? <p role="alert">The dishes could not be loaded.</p> : dishes === null ? <p role="status">Loading dishes.</p>
      : dishes.length === 0 ? <p>No dishes yet.</p> : <>
        {ratingError && <p role="alert">{ratingError}</p>}
        {deleteError && <p role="alert">{deleteError}</p>}
        <ul>{dishes.map(dish => {
          const ratingValue = typeof dish.rating === 'number' ? dish.rating : 0
          return (
            <li key={dish.id}>
              <span>{dish.name}</span>{' '}
              <StarRating
                value={ratingValue}
                onChange={value => handleRatingChange(dish.id, value)}
                aria-label={`Rating for ${dish.name}: ${ratingValue} out of 5`}
              />{' '}
              <button type="button" onClick={() => handleDeleteDish(dish.id)}>
                Delete
              </button>
            </li>
          )
        })}</ul>
      </>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
