import repos from '../data/repos.json'

// The catalogue ships inside the bundle on the live site too, so the first paint
// never waits for a request. Everything here is derived from that one file.

export const all = repos

export const categories = (() => {
  const map = new Map()
  for (const r of repos) {
    if (!map.has(r.cat)) map.set(r.cat, { id: r.cat, name: r.catName, count: 0 })
    map.get(r.cat).count += 1
  }
  return [...map.values()].sort((a, b) => b.count - a.count)
})()

export const bySlug = new Map(repos.map((r) => [r.slug, r]))

export const byCategory = (cat) => repos.filter((r) => r.cat === cat)

const nf = new Intl.NumberFormat('ar-EG')

export const stars = (n) => (typeof n === 'number' ? nf.format(n) : '—')

export const date = (iso) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${Number(d)}/${Number(m)}/${y}`
}

/** Search over the name, the owner, the one-liner and the longer Arabic lead. */
export const search = (list, q) => {
  const needle = q.trim().toLowerCase()
  if (!needle) return list
  return list.filter((r) =>
    [r.name, r.owner, r.one, r.lead, r.en, ...(r.topics || [])]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(needle)),
  )
}

export const githubUrl = (r) => `https://github.com/${r.owner}/${r.name}`
