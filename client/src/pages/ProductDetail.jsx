import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../context/CartContext'
import { getToken } from '../lib/auth'
import { getProduct } from '../api/products'
import './ProductDetail.css'

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch((err) => setError(err.response?.data?.message || err.message))
  }, [id])

  const soldOut = (product?.stock ?? 0) === 0

  const requireLogin = () => {
    if (getToken()) return false
    if (confirm('장바구니는 로그인 후 이용할 수 있습니다. 로그인 페이지로 이동할까요?')) {
      navigate('/login')
    }
    return true
  }

  const handleAddToCart = async () => {
    if (requireLogin()) return
    await addItem(product, 1)
    if (confirm('장바구니에 담았습니다. 장바구니로 이동할까요?')) {
      navigate('/cart')
    }
  }

  const handleBuyNow = async () => {
    if (requireLogin()) return
    await addItem(product, 1)
    navigate('/checkout')
  }

  return (
    <div className="detail">
      <Navbar user={user} onLogout={logout} />

      <div className="detail__inner">
        <Link to="/" className="detail__back">
          ← 목록으로
        </Link>

        {error ? (
          <p className="detail__error">상품을 불러오지 못했습니다: {error}</p>
        ) : !product ? (
          <p className="detail__loading">불러오는 중...</p>
        ) : (
          <div className="detail__content">
            <div className="detail__media">
              {product.image ? (
                <img src={product.image} alt={product.name} />
              ) : (
                <span className="detail__media-empty">🍩</span>
              )}
            </div>

            <div className="detail__info">
              {product.category && (
                <span className="detail__category">{product.category}</span>
              )}
              <h1 className="detail__name">{product.name}</h1>
              <p className="detail__price">
                {product.price?.toLocaleString()}
                <span>원</span>
              </p>

              <div className="detail__meta">
                <div className="detail__meta-row">
                  <span className="detail__meta-label">상품코드</span>
                  <span className="detail__meta-value">{product.sku}</span>
                </div>
                <div className="detail__meta-row">
                  <span className="detail__meta-label">재고</span>
                  <span className="detail__meta-value">
                    {soldOut ? (
                      <span className="detail__soldout">품절</span>
                    ) : (
                      `${product.stock.toLocaleString()}개`
                    )}
                  </span>
                </div>
              </div>

              {product.description && (
                <p className="detail__desc">{product.description}</p>
              )}

              <div className="detail__actions">
                <button
                  type="button"
                  className="detail__cart"
                  onClick={handleAddToCart}
                  disabled={soldOut}
                >
                  {soldOut ? '품절된 상품입니다' : '🛒 장바구니 담기'}
                </button>
                <button
                  type="button"
                  className="detail__buy"
                  onClick={handleBuyNow}
                  disabled={soldOut}
                >
                  바로 구매
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetail
