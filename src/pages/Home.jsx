import { useState } from 'react'
import Chips from '../components/Chips.jsx'
import Card from '../components/Card.jsx'
import { all, search } from '../data.js'

export default function Home() {
  const [q, setQ] = useState('')
  const list = search(all, q)

  return (
    <>
      <section className="hero">
        <p className="eyebrow">بيانات {all.length} مستودع</p>
        <h1>
          اكتشف <span className="accent">المميز</span>.. قبل أن يعرفه الجميع.
        </h1>
        <p className="sub">
          {all.length} مستودع مفتوح المصدر، بشرح عربي في سطر، وصورة لكل واحد، وصفحة لكل مستودع.
        </p>
        <div className="search">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث باسم المستودع أو صاحبه أو كلمة في الشرح"
            aria-label="بحث"
          />
        </div>
        <Chips />
      </section>

      <p className="count">عرض {list.length} من {all.length}</p>

      <div className="grid">
        {list.map((repo, i) => (
          <Card key={repo.slug} repo={repo} index={i} />
        ))}
      </div>

      {list.length === 0 ? <p className="empty">مفيش مستودع بالاسم ده. جرّب كلمة تانية.</p> : null}
    </>
  )
}
