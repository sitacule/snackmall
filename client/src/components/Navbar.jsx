import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Navbar.css'

const MENU = ['전체상품', 'BEST', '신상품', '사무실간식', '건강간식']

function Navbar({ user, onLogout }) {
  const isAdmin = user?.user_type === 'admin'
  const { count } = useCart()

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link to="/" className="nav__logo">
          snack<span>24</span>
        </Link>

        <div className="nav__search">
          <input type="text" placeholder="검색어를 입력해주세요" />
          <button type="button" aria-label="검색">
            🔍
          </button>
        </div>

        <nav className="nav__menu">
          {MENU.map((item) => (
            <a key={item} href="#" className="nav__menu-item">
              {item}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          {isAdmin && (
            <Link to="/admin" className="nav__admin">
              관리자
            </Link>
          )}

          {user ? (
            <>
              <span className="nav__welcome">
                <strong>{user.name}</strong>님 환영합니다
              </span>
              <Link to="/orders" className="nav__link">
                주문내역
              </Link>
              <button type="button" className="nav__link nav__logout" onClick={onLogout}>
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav__link">
                로그인
              </Link>
              <Link to="/signup" className="nav__link">
                회원가입
              </Link>
            </>
          )}

          <Link to="/cart" className="nav__cart" aria-label="장바구니">
            🛒
            {count > 0 && <span className="nav__cart-badge">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Navbar
