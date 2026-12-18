import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { loadDishes, loadDish, createDish, deleteDish } from './dishes.js'

const FALLBACK_IMAGE = '/images/dish-fallback.png'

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
        ★
      </button>
    )
  }

  return (
    <div aria-label={ariaLabel} role="img">
      {stars}
    </div>
  )
}

function DishCard({ dish, onRatingChange, onDelete, onOpenDetails }) {
  const ratingValue = typeof dish.rating === 'number' ? dish.rating : 0
  const [imageError, setImageError] = useState(false)

  const hasDescription = typeof dish.description === 'string' && dish.description.trim() !== ''
  const hasImage = typeof dish.imageUrl === 'string' && dish.imageUrl.trim() !== ''

  const imageSrc = !imageError && hasImage ? dish.imageUrl : FALLBACK_IMAGE
  const isFallback = imageError || !hasImage

  return (
    <article
      style={{
        display: 'flex',
        flexDirection: 'row',
        gap: '1rem',
        padding: '0.75rem 1rem',
        borderRadius: '0.75rem',
        border: '1px solid #e0e0e0',
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      <button
        type="button"
        onClick={onOpenDetails}
        style={{
          all: 'unset',
          display: 'flex',
          flexDirection: 'row',
          gap: '1rem',
          cursor: 'pointer',
          flex: '1 1 auto',
        }}
        aria-label={`View details for ${dish.name}`}
      >
        <div
          style={{
            flex: '0 0 96px',
            maxWidth: '96px',
            alignSelf: 'flex-start',
          }}
        >
          <figure
            style={{
              margin: 0,
              position: 'relative',
              width: '100%',
              paddingBottom: '75%',
              overflow: 'hidden',
              borderRadius: '0.5rem',
              backgroundColor: '#f3f4f6',
            }}
          >
            <img
              src={imageSrc}
              alt={isFallback ? `Placeholder image for ${dish.name}` : dish.name}
              onError={() => setImageError(true)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
            {isFallback && (
              <figcaption
                style={{
                  position: 'absolute',
                  insetInline: 0,
                  bottom: 0,
                  padding: '0.15rem 0.35rem',
                  fontSize: '0.65rem',
                  lineHeight: 1.2,
                  textAlign: 'center',
                  color: '#4b5563',
                  background: 'linear-gradient(to top, rgba(243,244,246,0.95), transparent)',
                }}
              >
                Placeholder image
              </figcaption>
            )}
          </figure>
        </div>

        <div
          style={{
            flex: '1 1 auto',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
          }}
        >
          <header
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem',
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: '1rem',
                lineHeight: 1.3,
                fontWeight: 600,
                color: '#111827',
                flex: '1 1 auto',
                wordBreak: 'break-word',
              }}
            >
              {dish.name}
            </h3>
          </header>

          {hasDescription && (
            <p
              style={{
                margin: 0,
                fontSize: '0.85rem',
                lineHeight: 1.5,
                color: '#4b5563',
              }}
            >
              {dish.description}
            </p>
          )}

          <div
            style={{
              marginTop: '0.15rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <StarRating
              value={ratingValue}
              onChange={(value) => onRatingChange(value)}
              aria-label={`Rating for ${dish.name}: ${ratingValue} out of 5`}
            />
            <span
              style={{
                fontSize: '0.75rem',
                color: '#6b7280',
                whiteSpace: 'nowrap',
              }}
            >
              {typeof dish.rating === 'number' ? `${dish.rating.toFixed(1)} / 5` : 'Not rated yet'}
            </span>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onDelete}
        style={{
          marginLeft: '0.5rem',
          borderRadius: '999px',
          border: '1px solid #fee2e2',
          padding: '0.15rem 0.6rem',
          fontSize: '0.75rem',
          lineHeight: 1.4,
          backgroundColor: '#fef2f2',
          color: '#b91c1c',
          cursor: 'pointer',
          alignSelf: 'flex-start',
        }}
      >
        Delete
      </button>
    </article>
  )
}

function DishDetails({ dish, onBack }) {
  const [imageError, setImageError] = useState(false)

  const hasDescription = typeof dish.description === 'string' && dish.description.trim() !== ''
  const hasImage = typeof dish.imageUrl === 'string' && dish.imageUrl.trim() !== ''
  const ratingValue = typeof dish.rating === 'number' ? dish.rating : 0

  const imageSrc = !imageError && hasImage ? dish.imageUrl : FALLBACK_IMAGE
  const isFallback = imageError || !hasImage

  return (
    <section aria-label="Dish details">
      <button
        type="button"
        onClick={onBack}
        style={{
          marginBottom: '0.75rem',
          borderRadius: '999px',
          border: '1px solid #e5e7eb',
          padding: '0.25rem 0.7rem',
          fontSize: '0.8rem',
          backgroundColor: '#f9fafb',
          color: '#374151',
          cursor: 'pointer',
        }}
      >
        ← Back to dishes
      </button>

      <article
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <header>
          <h2
            style={{
              margin: 0,
              fontSize: '1.4rem',
              lineHeight: 1.3,
              fontWeight: 600,
              color: '#111827',
            }}
          >
            {dish.name}
          </h2>
        </header>

        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: '1rem',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              flex: '0 0 220px',
              maxWidth: '260px',
            }}
          >
            <figure
              style={{
                margin: 0,
                position: 'relative',
                width: '100%',
                paddingBottom: '75%',
                overflow: 'hidden',
                borderRadius: '0.75rem',
                backgroundColor: '#f3f4f6',
              }}
            >
              <img
                src={imageSrc}
                alt={isFallback ? `Placeholder image for ${dish.name}` : dish.name}
                onError={() => setImageError(true)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
              {isFallback && (
                <figcaption
                  style={{
                    position: 'absolute',
                    insetInline: 0,
                    bottom: 0,
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.7rem',
                    lineHeight: 1.3,
                    textAlign: 'center',
                    color: '#4b5563',
                    background: 'linear-gradient(to top, rgba(243,244,246,0.95), transparent)',
                  }}
                >
                  Placeholder image
                </figcaption>
              )}
            </figure>
          </div>

          <div
            style={{
              flex: '1 1 200px',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            {hasDescription && (
              <section aria-label="Description">
                <h3
                  style={{
                    margin: '0 0 0.25rem',
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: '#111827',
                  }}
                >
                  Description
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: '0.9rem',
                    lineHeight: 1.6,
                    color: '#4b5563',
                  }}
                >
                  {dish.description}
                </p>
              </section>
            )}

            <section aria-label="Rating">
              <h3
                style={{
                  margin: '0 0 0.25rem',
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: '#111827',
                }}
              >
                Rating
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.9rem',
                  color: '#4b5563',
                }}
              >
                {typeof dish.rating === 'number'
                  ? `${dish.rating.toFixed(1)} / 5`
                  : 'Not rated yet'}
              </p>
              <StarRating
                value={ratingValue}
                onChange={() => {}}
                aria-label={`Average rating for ${dish.name}: ${ratingValue} out of 5`}
              />
            </section>
          </div>
        </div>
      </article>
    </section>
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
  const [selectedDishId, setSelectedDishId] = useState(null)
  const [selectedDish, setSelectedDish] = useState(null)
  const [detailsError, setDetailsError] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  useEffect(() => {
    const abort = new AbortController()
    loadDishes((path) => fetch(path, { signal: abort.signal })).then(
      (data) => setDishes(data),
      () => {
        if (!abort.signal.aborted) setFailed(true)
      }
    )
    return () => abort.abort()
  }, [])

  useEffect(() => {
    if (selectedDishId == null) {
      setSelectedDish(null)
      setDetailsError(null)
      setDetailsLoading(false)
      return
    }

    setDetailsError(null)
    setDetailsLoading(true)
    const abort = new AbortController()

    loadDish(selectedDishId, (path) => fetch(path, { signal: abort.signal })).then(
      (data) => {
        if (!abort.signal.aborted) {
          setSelectedDish(data)
          setDetailsLoading(false)
        }
      },
      (error) => {
        if (!abort.signal.aborted) {
          setDetailsError(error?.message || 'The dish could not be loaded.')
          setDetailsLoading(false)
        }
      }
    )

    return () => abort.abort()
  }, [selectedDishId])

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
      setDishes((current) =>
        current.map((dish) =>
          dish.id === dishId ? { ...dish, rating: updated.rating } : dish
        )
      )
      if (selectedDish && selectedDish.id === dishId) {
        setSelectedDish((current) =>
          current ? { ...current, rating: updated.rating } : current
        )
      }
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
      setDishes((current) => (current ? [...current, created] : [created]))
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
      setDishes((current) => current.filter((dish) => dish.id !== id))
      if (selectedDishId === id) {
        setSelectedDishId(null)
      }
    } catch (error) {
      setDeleteError(error?.message || 'The dish could not be deleted.')
    }
  }

  function handleOpenDetails(id) {
    setSelectedDishId(id)
  }

  function handleBackFromDetails() {
    setSelectedDishId(null)
  }

  let listContent
  if (failed) {
    listContent = <p role="alert">The dishes could not be loaded.</p>
  } else if (dishes === null) {
    listContent = <p role="status">Loading dishes.</p>
  } else if (dishes.length === 0) {
    listContent = <p>No dishes available.</p>
  } else {
    listContent = (
      <>
        {ratingError && <p role="alert">{ratingError}</p>}
        {deleteError && <p role="alert">{deleteError}</p>}
        <section
          aria-label="Available dishes"
          style={{
            marginTop: '0.5rem',
            maxHeight: '60vh',
            overflowY: 'auto',
            paddingRight: '0.25rem',
          }}
        >
          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            {dishes.map((dish) => (
              <li key={dish.id}>
                <DishCard
                  dish={dish}
                  onRatingChange={(value) => handleRatingChange(dish.id, value)}
                  onDelete={() => handleDeleteDish(dish.id)}
                  onOpenDetails={() => handleOpenDetails(dish.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      </>
    )
  }

  let detailsContent = null
  if (selectedDishId != null) {
    if (detailsLoading) {
      detailsContent = <p role="status">Loading dish details.</p>
    } else if (detailsError) {
      detailsContent = <p role="alert">{detailsError}</p>
    } else if (selectedDish) {
      detailsContent = (
        <DishDetails
          dish={selectedDish}
          onBack={handleBackFromDetails}
        />
      )
    }
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        padding: '1.5rem 0.75rem',
        background: 'linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%)',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '720px',
          backgroundColor: '#ffffff',
          borderRadius: '1rem',
          boxShadow: '0 10px 40px rgba(15,23,42,0.08)',
          padding: '1.5rem 1.25rem',
          boxSizing: 'border-box',
        }}
      >
        <header
          style={{
            marginBottom: '1.25rem',
            borderBottom: '1px solid #e5e7eb',
            paddingBottom: '0.75rem',
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: '1.5rem',
              lineHeight: 1.3,
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#111827',
            }}
          >
            DishRating
          </h1>
          <p
            style={{
              margin: '0.35rem 0 0',
              fontSize: '0.9rem',
              color: '#6b7280',
            }}
          >
            Rate and manage your favorite dishes.
          </p>
        </header>

        <section
          aria-label="Add a new dish"
          style={{
            marginBottom: '1.25rem',
            padding: '0.75rem 0.9rem',
            borderRadius: '0.75rem',
            backgroundColor: '#f9fafb',
            border: '1px solid #e5e7eb',
          }}
        >
          <h2
            style={{
              margin: '0 0 0.5rem',
              fontSize: '1rem',
              lineHeight: 1.3,
              fontWeight: 600,
              color: '#111827',
            }}
          >
            Dishes
          </h2>
          <form
            onSubmit={handleAddDish}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
              alignItems: 'center',
              marginBottom: '0.25rem',
            }}
          >
            <label
              style={{
                flex: '1 1 160px',
                fontSize: '0.85rem',
                color: '#374151',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.2rem',
              }}
            >
              Dish name
              <input
                type="text"
                value={newDishName}
                onChange={(event) => setNewDishName(event.target.value)}
                style={{
                  padding: '0.4rem 0.5rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #d1d5db',
                  fontSize: '0.9rem',
                  lineHeight: 1.4,
                }}
              />
            </label>
            <button
              type="submit"
              disabled={isCreating}
              style={{
                flex: '0 0 auto',
                padding: '0.45rem 0.9rem',
                borderRadius: '999px',
                border: 'none',
                fontSize: '0.9rem',
                fontWeight: 500,
                cursor: 'pointer',
                color: '#ffffff',
                background: isCreating ? '#9ca3af' : '#2563eb',
              }}
            >
              {isCreating ? 'Adding.' : 'Add Dish'}
            </button>
          </form>
          {createError && (
            <p
              role="alert"
              style={{
                margin: 0,
                fontSize: '0.8rem',
                color: '#b91c1c',
              }}
            >
              {createError}
            </p>
          )}
        </section>

        {selectedDishId == null ? listContent : detailsContent}
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
