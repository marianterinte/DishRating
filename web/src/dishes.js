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
    body: JSON.stringify({ name }),
  })
  if (!response.ok) throw new Error('The dish could not be created.')
  const dish = await response.json()
  return dish
}

export async function likeDish(id, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${encodeURIComponent(id)}/like`, {
    method: 'POST',
  })
  if (!response.ok) throw new Error('The dish could not be liked.')
  const result = await response.json()
  if (!result || typeof result.likes !== 'number') {
    throw new Error('The API returned an invalid like response.')
  }
  return result
}
