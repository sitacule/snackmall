import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import { getOrder } from '../api/orders'
import './OrderComplete.css'

const STATUS_LABEL = {
  pending: '주문 접수',
  paid: '결제 완료',
  preparing: '상품 준비중',
  shipped: '배송 중',
  delivered: '배송 완료',
  cancelled: '취소됨',
}

function OrderComplete() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getOrder(id)
      .then(setOrder)
      .catch((err) => setError(err.response?.data?.message || err.message))
  }, [id])

  return (
    <div className="complete">
      <Navbar user={user} onLogout={logout} />

      <div className="complete__inner">
        {error ? (
          <div className="complete__error">
            <p>주문 정보를 불러오지 못했습니다: {error}</p>
            <Link to="/orders" className="complete__btn complete__btn--primary">
              주문내역으로
            </Link>
          </div>
        ) : !order ? (
          <p className="complete__loading">불러오는 중...</p>
        ) : (
          <>
            <div className="complete__hero">
              <div className="complete__check">✓</div>
              <h1 className="complete__title">주문이 완료되었습니다</h1>
              <p className="complete__sub">
                주문번호 <strong>{order.orderNo}</strong>
              </p>
              <span className={`complete__status complete__status--${order.status}`}>
                {STATUS_LABEL[order.status] || order.status}
              </span>
            </div>

            <div className="complete__card">
              <h2>주문 상품</h2>
              <ul className="complete__items">
                {order.items.map((it, idx) => (
                  <li key={idx} className="complete-item">
                    <div className="complete-item__thumb">
                      {it.image ? <img src={it.image} alt={it.name} /> : <span>🍩</span>}
                    </div>
                    <span className="complete-item__name">{it.name}</span>
                    <span className="complete-item__qty">× {it.quantity}</span>
                    <span className="complete-item__price">
                      {(it.price * it.quantity).toLocaleString()}원
                    </span>
                  </li>
                ))}
              </ul>

              <div className="complete__total">
                <span>총 결제금액</span>
                <strong>{order.totalPrice.toLocaleString()}원</strong>
              </div>
            </div>

            {order.shippingAddress && (
              <div className="complete__card">
                <h2>배송지</h2>
                <div className="complete__ship">
                  <p>
                    <b>{order.shippingAddress.recipient}</b> · {order.shippingAddress.phone}
                  </p>
                  <p>
                    {order.shippingAddress.zipcode && `(${order.shippingAddress.zipcode}) `}
                    {order.shippingAddress.address} {order.shippingAddress.addressDetail}
                  </p>
                  {order.shippingAddress.memo && (
                    <p className="complete__memo">요청사항: {order.shippingAddress.memo}</p>
                  )}
                </div>
              </div>
            )}

            <div className="complete__actions">
              <button
                type="button"
                className="complete__btn complete__btn--ghost"
                onClick={() => navigate('/')}
              >
                쇼핑 계속하기
              </button>
              <button
                type="button"
                className="complete__btn complete__btn--primary"
                onClick={() => navigate('/orders')}
              >
                주문내역 보기
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default OrderComplete
