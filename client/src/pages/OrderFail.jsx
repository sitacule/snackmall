import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import './OrderFail.css'

function OrderFail() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const reason = location.state?.reason || '결제가 정상적으로 처리되지 않았습니다.'

  return (
    <div className="fail">
      <Navbar user={user} onLogout={logout} />

      <div className="fail__inner">
        <div className="fail__icon">✕</div>
        <h1 className="fail__title">결제에 실패했습니다</h1>
        <p className="fail__reason">{reason}</p>
        <p className="fail__note">
          결제가 완료되지 않아 주문이 접수되지 않았습니다. 장바구니 상품은 그대로 유지됩니다.
        </p>

        <div className="fail__actions">
          <button
            type="button"
            className="fail__btn fail__btn--ghost"
            onClick={() => navigate('/cart')}
          >
            장바구니로
          </button>
          <button
            type="button"
            className="fail__btn fail__btn--primary"
            onClick={() => navigate('/checkout')}
          >
            다시 시도하기
          </button>
        </div>
      </div>
    </div>
  )
}

export default OrderFail
