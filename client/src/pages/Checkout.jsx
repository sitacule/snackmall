import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as PortOne from '@portone/browser-sdk/v2'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../context/CartContext'
import { getToken } from '../lib/auth'
import { createOrder } from '../api/orders'
import './Checkout.css'

const emptyAddress = {
  recipient: '',
  phone: '',
  zipcode: '',
  address: '',
  addressDetail: '',
  memo: '',
}

// 포트원 V2 결제 설정
const STORE_ID = import.meta.env.VITE_PORTONE_STORE_ID
const CHANNEL_KEY = import.meta.env.VITE_PORTONE_CHANNEL_KEY

function Checkout() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { items, clear, total } = useCart()
  const [form, setForm] = useState(emptyAddress)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // 로그인 유저 정보로 받는사람/주소 기본값 채우기
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        recipient: prev.recipient || user.name || '',
        address: prev.address || user.address || '',
      }))
    }
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // 결제 성공 후 백엔드에 주문을 생성한다. (서버가 paymentId로 결제를 재검증)
  const placeOrder = async (paymentId) => {
    try {
      const order = await createOrder({
        items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
        shippingAddress: form,
        paymentId,
      })
      await clear()
      navigate(`/order-complete/${order._id}`)
    } catch (err) {
      // 결제는 됐지만 주문 생성/검증 실패 → 실패 페이지로
      navigate('/order-fail', {
        state: { reason: err.response?.data?.message || err.message },
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!getToken()) {
      navigate('/login')
      return
    }
    if (items.length === 0) {
      setError('장바구니가 비어 있습니다.')
      return
    }
    if (!STORE_ID || !CHANNEL_KEY) {
      setError('결제 설정(Store ID/채널 키)이 없습니다.')
      return
    }

    setSubmitting(true)

    const orderName =
      items.length > 1 ? `${items[0].name} 외 ${items.length - 1}건` : items[0].name

    // 결제 식별자 — 일부 PG(KG이니시스)는 최대 40자 제한이라 하이픈 제거(prefix 4 + 32 = 36자)
    const paymentId = `pay_${crypto.randomUUID().replace(/-/g, '')}`

    try {
      // 포트원 V2 결제창 호출
      const response = await PortOne.requestPayment({
        storeId: STORE_ID,
        channelKey: CHANNEL_KEY,
        paymentId,
        orderName,
        totalAmount: total,
        currency: 'CURRENCY_KRW',
        payMethod: 'CARD',
        customer: {
          fullName: form.recipient,
          phoneNumber: form.phone,
          email: user?.email || '',
        },
      })

      // code가 존재하면 결제 실패/취소 → 실패 페이지로
      if (response.code != null) {
        setSubmitting(false)
        navigate('/order-fail', { state: { reason: response.message } })
        return
      }

      // 결제 성공 → 서버가 paymentId로 재검증 후 주문 생성
      await placeOrder(paymentId)
    } catch (err) {
      setSubmitting(false)
      navigate('/order-fail', {
        state: { reason: err.message || '결제 처리 중 오류가 발생했습니다.' },
      })
    }
  }

  if (items.length === 0) {
    return (
      <div className="checkout">
        <Navbar user={user} onLogout={logout} />
        <div className="checkout__inner checkout__empty">
          <p>주문할 상품이 없습니다.</p>
          <button type="button" onClick={() => navigate('/')}>
            쇼핑하러 가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout">
      <Navbar user={user} onLogout={logout} />

      <div className="checkout__inner">
        <h1 className="checkout__title">주문/결제</h1>

        <form className="checkout__layout" onSubmit={handleSubmit}>
          <div className="checkout__main">
            <section className="checkout__section">
              <h2>배송지</h2>
              <div className="checkout__row">
                <label className="checkout__field">
                  <span>
                    받는 사람 <em>*</em>
                  </span>
                  <input
                    name="recipient"
                    value={form.recipient}
                    onChange={handleChange}
                    required
                  />
                </label>
                <label className="checkout__field">
                  <span>
                    연락처 <em>*</em>
                  </span>
                  <input
                    name="phone"
                    placeholder="010-0000-0000"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              <label className="checkout__field">
                <span>우편번호</span>
                <input
                  name="zipcode"
                  placeholder="00000"
                  value={form.zipcode}
                  onChange={handleChange}
                />
              </label>

              <label className="checkout__field">
                <span>
                  주소 <em>*</em>
                </span>
                <input
                  name="address"
                  placeholder="기본 주소"
                  value={form.address}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="checkout__field">
                <span>상세주소</span>
                <input
                  name="addressDetail"
                  placeholder="동/호수 등"
                  value={form.addressDetail}
                  onChange={handleChange}
                />
              </label>

              <label className="checkout__field">
                <span>배송 요청사항</span>
                <input
                  name="memo"
                  placeholder="예: 부재 시 문 앞에 놓아주세요"
                  value={form.memo}
                  onChange={handleChange}
                />
              </label>
            </section>

            <section className="checkout__section">
              <h2>주문 상품 ({items.length})</h2>
              <ul className="checkout__items">
                {items.map((item) => (
                  <li key={item._id} className="checkout-item">
                    <div className="checkout-item__thumb">
                      {item.image ? <img src={item.image} alt={item.name} /> : <span>🍩</span>}
                    </div>
                    <span className="checkout-item__name">{item.name}</span>
                    <span className="checkout-item__qty">× {item.quantity}</span>
                    <span className="checkout-item__price">
                      {(item.price * item.quantity).toLocaleString()}원
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="checkout__summary">
            <h2>결제 금액</h2>
            <div className="checkout__summary-row">
              <span>총 상품금액</span>
              <span>{total.toLocaleString()}원</span>
            </div>
            <div className="checkout__summary-row">
              <span>배송비</span>
              <span>무료</span>
            </div>
            <div className="checkout__summary-total">
              <span>최종 결제금액</span>
              <strong>{total.toLocaleString()}원</strong>
            </div>

            {error && <p className="checkout__error">{error}</p>}

            <button type="submit" className="checkout__submit" disabled={submitting}>
              {submitting ? '주문 처리 중...' : `${total.toLocaleString()}원 결제하기`}
            </button>
          </aside>
        </form>
      </div>
    </div>
  )
}

export default Checkout
