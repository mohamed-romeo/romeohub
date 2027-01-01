import { Link } from 'react-router-dom'
import { categories, all } from '../data.js'

export default function Chips({ active }) {
  return (
    <div className="chips">
      <Link className={active ? 'chip' : 'chip is-on'} to="/">
        كل المستودعات {all.length}
      </Link>
      {categories.map((c) => (
        <Link
          key={c.id}
          className={active === c.id ? 'chip is-on' : 'chip'}
          to={`/cat/${c.id}`}
        >
          {c.name} {c.count}
        </Link>
      ))}
    </div>
  )
}
