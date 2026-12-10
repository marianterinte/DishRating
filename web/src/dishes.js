export async function loadDishes(fetcher = fetch) {
  const response = await fetcher('/api/dishes')
  if (!response.ok) throw new Error('The dishes could not be loaded.')
  const dishes = await response.json()
  if (!Array.isArray(dishes)) throw new Error('The API returned an invalid dish list.')
  return dishes
}

export async function loadDish(id, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${encodeURIComponent(id)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error('The dish could not be loaded.')
  const dish = await response.json()
  if (!dish || typeof dish.name !== 'string' || (dish.id != null && !Number.isInteger(dish.id))) {
    throw new Error('The API returned invalid dish details.')
  }
  return dish
}

export async function deleteDish(id, fetcher = fetch) {
  const response = await fetcher(`/api/dishes/${encodeURIComponent(id)}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('The dish could not be deleted.')
}
