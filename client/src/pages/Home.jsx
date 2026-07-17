import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import ProductCard from '../components/ProductCard'
import { useAuth } from '../hooks/useAuth'
import { getProducts } from '../api/products'
import { toArray } from '../lib/toArray'
import './Home.css'

function Home() {
  const { user, logout } = useAuth()
  const [products, setProducts] = useState([])

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(toArray(data)))
      .catch(() => setProducts([]))
  }, [])

  return (
    <div className="home">
      <Navbar user={user} onLogout={logout} />

      <section className="hero">
        <div className="hero__inner">
          <div className="hero__text">
            <span className="hero__badge">RENEWAL</span>
            <h2 className="hero__title">
              오직 스낵24에서!
              <br />
              취향 저격 간식 총집합
            </h2>
            <p className="hero__desc">✓ 7000개 사무실 간식을 책임지는 MD PICK</p>
          </div>
          <div className="hero__visual">🍪🍫🥨🍿</div>
        </div>
      </section>

      <section className="best">
        <div className="best__head">
          <h3 className="best__title">🔥 지금 제일 핫한 BEST!</h3>
          <p className="best__sub">처음이라면 베스트 상품으로!</p>
        </div>

        <div className="best__grid">
          {products.length === 0 ? (
            <p className="best__empty">등록된 상품이 없습니다.</p>
          ) : (
            products.map((product) => <ProductCard key={product._id} product={product} />)
          )}
        </div>
      </section>
    </div>
  )
}

export default Home
