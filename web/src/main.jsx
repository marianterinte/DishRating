import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { loadDishes } from './dishes.js'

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

  return <main>
    <h1>DishRating</h1>
    <h2>Dishes</h2>
    {failed ? <p role="alert">The dishes could not be loaded.</p> : dishes === null ? <p role="status">Loading dishes.</p>
      : dishes.length === 0 ? <p>No dishes yet.</p> : <>
        {ratingError && <p role="alert">{ratingError}</p>}
        <ul>{dishes.map(dish => {
          const ratingValue = typeof dish.rating === 'number' ? dish.rating : 0
          return (
            <li key={dish.id}>
              <span>{dish.name}</span>{' '}
              <StarRating
                value={ratingValue}
                onChange={value => handleRatingChange(dish.id, value)}
                aria-label={`Rating for ${dish.name}: ${ratingValue} out of 5`}
              />
            </li>
          )
        })}</ul>
      </>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
