export async function loadDishes(fetcher = fetch) {
  const response = await fetcher('/api/dishes')
  if (!response.ok) throw new Error('The dishes could not be loaded.')
  const dishes = await response.json()
  if (!Array.isArray(dishes)) throw new Error('The API returned an invalid dish list.')
  return dishes
}

export async function deleteDish(id, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('The dish could not be deleted.')
}

export async function createDish(name, fetcher = fetch) {
  const response = await fetcher('/api/dishes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  })
  if (!response.ok) {
    let message = 'The dish could not be created.'
    try {
      const data = await response.json()
      if (data && typeof data.error === 'string') {
        message = data.error
      }
    } catch {
    }
    throw new Error(message)
  }
  const dish = await response.json()
  if (!dish || typeof dish.id !== 'number' || typeof dish.name !== 'string') {
    throw new Error('The API returned an invalid dish.')
  }
  return dish
}

export async function loadDishComments(id, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${encodeURIComponent(id)}/comments`)
  if (!response.ok) {
    let message = 'The comments could not be loaded.'
    try {
      const data = await response.json()
      if (data && typeof data.error === 'string') {
        message = data.error
      }
    } catch {
    }
    throw new Error(message)
  }
  const comments = await response.json()
  if (!Array.isArray(comments)) throw new Error('The API returned an invalid comment list.')
  for (const comment of comments) {
    if (!comment || typeof comment.text !== 'string') {
      throw new Error('The API returned an invalid comment list.')
    }
  }
  return comments
}

export async function addDishComment(id, text, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${encodeURIComponent(id)}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  })
  if (!response.ok) {
    let message = 'The comment could not be added.'
    try {
      const data = await response.json()
      if (data && typeof data.error === 'string') {
        message = data.error
      }
    } catch {
    }
    throw new Error(message)
  }
  const comment = await response.json()
  if (!comment || typeof comment.text !== 'string') {
    throw new Error('The API returned an invalid comment.')
  }
  return comment
}
