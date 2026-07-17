import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../context/CartContext'
import { getToken } from '../lib/auth'
import './Cart.css'

function Cart() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { items, updateQty, removeItem, total } = useCart()

  const handleCheckout = () => {
    if (!getToken()) {
      if (confirm('주문하려면 로그인이 필요합니다. 로그인 페이지로 이동할까요?')) {
        navigate('/login')
      }
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="cart">
      <Navbar user={user} onLogout={logout} />

      <div className="cart__inner">
        <h1 className="cart__title">장바구니</h1>

        {items.length === 0 ? (
          <div className="cart__empty">
            <p>장바구니가 비어 있습니다.</p>
            <Link to="/" className="cart__go-shop">
              쇼핑하러 가기
            </Link>
          </div>
        ) : (
          <div className="cart__layout">
            <ul className="cart__list">
              {items.map((item) => (
                <li key={item._id} className="cart-item">
                  <Link to={`/products/${item._id}`} className="cart-item__thumb">
                    {item.image ? (
                      <img src={item.image} alt={item.name} />
                    ) : (
                      <span>🍩</span>
                    )}
                  </Link>

                  <div className="cart-item__info">
                    <Link to={`/products/${item._id}`} className="cart-item__name">
                      {item.name}
                    </Link>
                    <p className="cart-item__price">{item.price.toLocaleString()}원</p>
                  </div>

                  <div className="cart-item__qty">
                    <button
                      type="button"
                      onClick={() => updateQty(item._id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item._id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>

                  <p className="cart-item__subtotal">
                    {(item.price * item.quantity).toLocaleString()}원
                  </p>

                  <button
                    type="button"
                    className="cart-item__remove"
                    onClick={() => removeItem(item._id)}
                    aria-label="삭제"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <aside className="cart__summary">
              <h2>주문 요약</h2>
              <div className="cart__summary-row">
                <span>총 상품금액</span>
                <span>{total.toLocaleString()}원</span>
              </div>
              <div className="cart__summary-row">
                <span>배송비</span>
                <span>무료</span>
              </div>
              <div className="cart__summary-total">
                <span>결제 예정금액</span>
                <strong>{total.toLocaleString()}원</strong>
              </div>

              <button type="button" className="cart__order-btn" onClick={handleCheckout}>
                결제하기
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

export default Cart
