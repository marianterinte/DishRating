export async function loadDishes(fetcher = fetch) {
  const response = await fetcher('/api/dishes')
  if (!response.ok) throw new Error('The dishes could not be loaded.')
  const dishes = await response.json()
  if (!Array.isArray(dishes)) throw new Error('The API returned an invalid dish list.')
  return dishes
}

export async function loadDish(id, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${id}`)
  if (response.status === 404) {
    throw new Error('The dish was not found.')
  }
  if (!response.ok) throw new Error('The dish could not be loaded.')
  return response.json()
}

export async function createDish(name, fetcher = fetch) {
  const response = await fetcher('/api/dishes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!response.ok) throw new Error('The dish could not be created.')
  return response.json()
}

export async function deleteDish(id, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${id}`, {
    method: 'DELETE',
  })
  if (response.status === 404) {
    throw new Error('The dish was not found.')
  }
  if (!response.ok) {
    throw new Error('The dish could not be deleted.')
  }
}
