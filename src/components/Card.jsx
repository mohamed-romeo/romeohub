import { Link } from 'react-router-dom'
import { stars, date } from '../data.js'

export default function Card({ repo, index }) {
  return (
    <Link className="card" to={`/repo/${repo.slug}`}>
      <div className="card-n">{String(index + 1).padStart(2, '0')}</div>
      <div className="card-body">
        <div className="card-top">
          {repo.img ? <img className="avatar" src={repo.img} alt="" loading="lazy" /> : null}
          <div>
            <h3>{repo.name}</h3>
            <span className="owner">{repo.owner}</span>
          </div>
        </div>
        <p className="one">{repo.one}</p>
        <div className="meta">
          <span className="stars">★ {stars(repo.stars)}</span>
          {repo.lang ? <span className="lang">{repo.lang}</span> : null}
          <span className="cat">{repo.catName}</span>
          <span className="date">{date(repo.updated)}</span>
        </div>
      </div>
    </Link>
  )
}
