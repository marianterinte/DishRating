import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createDish, deleteDish, loadDishes, loadDishComments, addDishComment } from './dishes.js'

function DishComments({ dishId }) {
  const [comments, setComments] = useState(null)
  const [loadingError, setLoadingError] = useState('')
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoadingError('')
    setComments(null)
    loadDishComments(dishId).then(
      data => {
        if (!cancelled) setComments(data)
      },
      error => {
        if (!cancelled) setLoadingError(error?.message || 'The comments could not be loaded.')
      }
    )
    return () => {
      cancelled = true
    }
  }, [dishId])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')
    const trimmed = newComment.trim()
    if (!trimmed) {
      setSubmitError('Please enter a comment.')
      return
    }
    setSubmitting(true)
    try {
      const created = await addDishComment(dishId, trimmed)
      setComments(current => (current ? [...current, created] : [created]))
      setNewComment('')
    } catch (error) {
      setSubmitError(error?.message || 'The comment could not be added.')
    } finally {
      setSubmitting(false)
    }
  }

  return <section aria-labelledby={`dish-${dishId}-comments-heading`}>
    <h3 id={`dish-${dishId}-comments-heading`}>Anonymous comments</h3>
    {loadingError && <p role="alert">{loadingError}</p>}
    {comments === null && !loadingError ? <p role="status">Loading comments.</p> : null}
    {comments && comments.length === 0 && !loadingError ? <p>No comments yet.</p> : null}
    {comments && comments.length > 0 && !loadingError ? <ul>
      {comments.map((comment, index) => <li key={index}>{comment.text}</li>)}
    </ul> : null}
    <form onSubmit={handleSubmit}>
      {submitError && <p role="alert">{submitError}</p>}
      <label>
        Add an anonymous comment
        <textarea
          value={newComment}
          onChange={event => setNewComment(event.target.value)}
          disabled={submitting}
        />
      </label>
      <button type="submit" disabled={submitting}>
        {submitting ? 'Adding comment.' : 'Add comment'}
      </button>
    </form>
  </section>
}

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [newDishName, setNewDishName] = useState('')
  const [newDishError, setNewDishError] = useState('')
  const [creating, setCreating] = useState(false)
  const [selectedDishId, setSelectedDishId] = useState(null)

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
      if (selectedDishId === dish.id) {
        setSelectedDishId(null)
      }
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
      : dishes.length === 0 ? <p>No dishes yet.</p> : <>
        <ul>{dishes.map(dish => <li key={dish.id}>
          <button
            type="button"
            onClick={() => setSelectedDishId(dish.id)}
            aria-pressed={selectedDishId === dish.id}
          >
            {dish.name}
          </button>{' '}
          <button type="button" aria-label={`Delete ${dish.name}`} disabled={deletingId !== null} onClick={() => handleDelete(dish)}>
            {deletingId === dish.id ? 'Deleting.' : 'Delete'}
          </button>
        </li>)}
        </ul>
        {selectedDishId != null && <DishComments dishId={selectedDishId} />}
      </>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
