export function shuffle(ids, random = Math.random) {
  const result = [...ids];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function restore(ids, saved) {
  const { order, favorites } = saved ?? {};
  const valid = Array.isArray(order) && order.length === ids.length &&
    new Set(order).size === ids.length && order.every(id => ids.includes(id));
  return {
    order: valid ? order : shuffle(ids),
    favorites: Array.isArray(favorites) ? [...new Set(favorites.filter(id => ids.includes(id)))] : []
  };
}
