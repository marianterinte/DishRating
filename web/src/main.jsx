import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createDish, loadDishes } from './dishes.js'

function App() {
  const [dishes, setDishes] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reload, setReload] = useState(0)
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const submitInProgress = useRef(false)

  useEffect(() => {
    const abort = new AbortController()
    loadDishes(path => fetch(path, { signal: abort.signal })).then(list => {
      if (abort.signal.aborted) return
      setDishes(list)
      setFailed(false)
    }, () => {
      if (!abort.signal.aborted) setFailed(true)
    })
    return () => abort.abort()
  }, [reload])

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitInProgress.current) return

    submitInProgress.current = true
    setSubmitting(true)
    setSubmitError('')
    try {
      await createDish(name)
      setName('')
      setReload(count => count + 1)
    } catch {
      setSubmitError('The dish could not be added. Enter a dish name and try again.')
    } finally {
      submitInProgress.current = false
      setSubmitting(false)
    }
  }

  return <main>
    <h1>DishRating</h1>
    <h2>New Dish</h2>
    <form onSubmit={handleSubmit}>
      <label htmlFor="dish-name">Dish name</label>
      <input id="dish-name" name="name" value={name} onChange={event => setName(event.target.value)} disabled={submitting} required />
      <button type="submit" disabled={submitting}>{submitting ? 'Adding dish.' : 'Add dish'}</button>
      {submitError && <p role="alert">{submitError}</p>}
    </form>
    <h2>Dishes</h2>
    {failed ? <p role="alert">The dishes could not be loaded.</p> : dishes === null ? <p role="status">Loading dishes.</p>
      : dishes.length === 0 ? <p>No dishes yet.</p> : <ul>{dishes.map(dish => <li key={dish.id}>{dish.name}</li>)}</ul>}
  </main>
}

createRoot(document.getElementById('root')).render(<App />)
