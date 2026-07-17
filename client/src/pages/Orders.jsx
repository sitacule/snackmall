import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import { getMyOrders, cancelOrder } from '../api/orders'
import { toArray } from '../lib/toArray'
import './Orders.css'

const STATUS_LABEL = {
  pending: '주문 접수',
  paid: '결제 완료',
  preparing: '상품 준비중',
  shipped: '배송 중',
  delivered: '배송 완료',
  cancelled: '취소됨',
}

// 배송 시작 전(취소 가능) 상태
const CANCELLABLE = ['pending', 'paid', 'preparing']

function Orders() {
  const navigate = useNavigate()
  const { user, loading, logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (loading) return
    if (!localStorage.getItem('token')) {
      setError('로그인이 필요합니다.')
      return
    }
    getMyOrders()
      .then((data) => setOrders(toArray(data)))
      .catch((err) => setError(err.response?.data?.message || err.message))
  }, [loading])

  const formatDate = (iso) => new Date(iso).toLocaleString('ko-KR')

  const handleCancel = async (id) => {
    if (!confirm('이 주문을 취소할까요? 재고가 복원됩니다.')) return
    try {
      const updated = await cancelOrder(id)
      setOrders((prev) => prev.map((o) => (o._id === id ? updated : o)))
    } catch (err) {
      alert(err.response?.data?.message || err.message)
    }
  }

  return (
    <div className="orders">
      <Navbar user={user} onLogout={logout} />

      <div className="orders__inner">
        <h1 className="orders__title">주문 내역</h1>

        {error ? (
          <div className="orders__empty">
            <p>{error}</p>
            <button type="button" onClick={() => navigate('/login')}>
              로그인하러 가기
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders__empty">
            <p>주문 내역이 없습니다.</p>
            <Link to="/" className="orders__go-shop">
              쇼핑하러 가기
            </Link>
          </div>
        ) : (
          <ul className="orders__list">
            {orders.map((order) => (
              <li key={order._id} className="order-card">
                <div className="order-card__head">
                  <div>
                    {order.orderNo && (
                      <span className="order-card__no">{order.orderNo}</span>
                    )}
                    <span className="order-card__date">{formatDate(order.createdAt)}</span>
                  </div>
                  <span className={`order-card__status order-card__status--${order.status}`}>
                    {STATUS_LABEL[order.status] || order.status}
                  </span>
                </div>

                <ul className="order-card__items">
                  {order.items.map((it, idx) => (
                    <li key={idx} className="order-card__item">
                      <span className="order-card__item-name">{it.name}</span>
                      <span className="order-card__item-qty">× {it.quantity}</span>
                      <span className="order-card__item-price">
                        {(it.price * it.quantity).toLocaleString()}원
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="order-card__total">
                  <span>합계</span>
                  <strong>{order.totalPrice.toLocaleString()}원</strong>
                </div>

                {CANCELLABLE.includes(order.status) && (
                  <div className="order-card__actions">
                    <button
                      type="button"
                      className="order-card__cancel"
                      onClick={() => handleCancel(order._id)}
                    >
                      주문 취소
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Orders
