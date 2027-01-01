import { useState } from 'react'
import { useParams } from 'react-router-dom'
import Chips from '../components/Chips.jsx'
import Card from '../components/Card.jsx'
import { byCategory, categories, search } from '../data.js'

export default function Category() {
  const { cat } = useParams()
  const [q, setQ] = useState('')
  const meta = categories.find((c) => c.id === cat)
  const list = search(byCategory(cat), q)

  if (!meta) return <p className="empty">القسم ده مش موجود.</p>

  return (
    <>
      <section className="hero is-small">
        <h1>{meta.name}</h1>
        <p className="sub">{meta.count} مستودع في القسم ده.</p>
        <div className="search">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث جوه القسم"
            aria-label="بحث"
          />
        </div>
        <Chips active={cat} />
      </section>

      <p className="count">عرض {list.length} من {meta.count}</p>
      <div className="grid">
        {list.map((repo, i) => (
          <Card key={repo.slug} repo={repo} index={i} />
        ))}
      </div>
    </>
  )
}
