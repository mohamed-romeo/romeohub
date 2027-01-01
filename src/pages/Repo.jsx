import { Link, useParams } from 'react-router-dom'
import { bySlug, date, githubUrl, stars } from '../data.js'

export default function Repo() {
  const { slug } = useParams()
  const repo = bySlug.get(slug)

  if (!repo) return <p className="empty">المستودع ده مش موجود في الكتالوج.</p>

  return (
    <article className="repo">
      <nav className="crumbs">
        <Link to="/">المستودعات</Link> / <Link to={`/cat/${repo.cat}`}>{repo.catName}</Link> / {repo.owner}
      </nav>

      <h1>{repo.name}</h1>
      <p className="lead">{repo.lead || repo.one}</p>

      {repo.img ? <img className="shot" src={repo.img} alt="" /> : null}

      <dl className="facts">
        <div><dt>المالك</dt><dd>{repo.owner}</dd></div>
        <div><dt>النجوم</dt><dd>★ {stars(repo.stars)}</dd></div>
        <div><dt>آخر تحديث</dt><dd>{date(repo.updated)}</dd></div>
        {repo.lang ? <div><dt>اللغة</dt><dd>{repo.lang}</dd></div> : null}
        {repo.license ? <div><dt>الرخصة</dt><dd>{repo.license}</dd></div> : null}
      </dl>

      {repo.topics?.length ? (
        <p className="topics">
          {repo.topics.map((t) => (
            <span key={t} className="topic">{t}</span>
          ))}
        </p>
      ) : null}

      {repo.cmd ? (
        <>
          <h2>التثبيت</h2>
          <pre className="cmd">{repo.cmd}</pre>
        </>
      ) : null}

      <p>
        <a className="btn" href={githubUrl(repo)} target="_blank" rel="noreferrer noopener">
          افتح المستودع على GitHub
        </a>
      </p>
    </article>
  )
}
