import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="site-head">
      <div className="wrap head-in">
        <Link to="/" className="brand">
          <img src="/assets/logo-mark-BWP0HKi1.png" alt="" width="34" height="34" />
          <span>روميو هب</span>
        </Link>
        <nav>
          <Link to="/">المستودعات</Link>
          <Link to="/about">عن الموقع</Link>
        </nav>
      </div>
    </header>
  )
}
