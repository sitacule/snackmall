import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getProducts, deleteProduct } from '../api/products'
import { getUsers, deleteUser } from '../api/users'
import { getAllOrders, updateOrderStatus } from '../api/orders'
import { toArray } from '../lib/toArray'
import './Admin.css'

const PRODUCTS_PER_PAGE = 2

const ORDER_STATUSES = ['pending', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled']
const ORDER_STATUS_LABEL = {
  pending: '주문 접수',
  paid: '결제 완료',
  preparing: '상품 준비중',
  shipped: '배송 중',
  delivered: '배송 완료',
  cancelled: '취소됨',
}

function Admin() {
  const navigate = useNavigate()
  const { user, loading } = useAuth()
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('products') // products | users | orders
  const [productQuery, setProductQuery] = useState('')
  const [userQuery, setUserQuery] = useState('')
  const [productPage, setProductPage] = useState(1)
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')

  const isAdmin = user?.user_type === 'admin'

  useEffect(() => {
    if (isAdmin) loadData()
  }, [isAdmin])

  const loadData = () => {
    getProducts().then((d) => setProducts(toArray(d))).catch(() => {})
    getUsers().then((d) => setUsers(toArray(d))).catch(() => {})
    getAllOrders().then((d) => setOrders(toArray(d))).catch(() => {})
  }

  const handleStatusChange = async (id, status) => {
    try {
      const updated = await updateOrderStatus(id, status)
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status: updated.status } : o)))
    } catch (err) {
      alert(err.response?.data?.message || err.message)
    }
  }

  const stats = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + (p.stock ?? 0), 0)
    const inventoryValue = products.reduce(
      (sum, p) => sum + (p.price ?? 0) * (p.stock ?? 0),
      0
    )
    const adminCount = users.filter((u) => u.user_type === 'admin').length
    return {
      productCount: products.length,
      totalStock,
      inventoryValue,
      userCount: users.length,
      adminCount,
      customerCount: users.length - adminCount,
    }
  }, [products, users])

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    )
  }, [products, productQuery])

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) => u.email?.toLowerCase().includes(q) || u.name?.toLowerCase().includes(q)
    )
  }, [users, userQuery])

  // 주문 상태별 개수 + 상태 필터
  const orderCounts = useMemo(() => {
    const counts = { all: orders.length }
    ORDER_STATUSES.forEach((s) => {
      counts[s] = orders.filter((o) => o.status === s).length
    })
    return counts
  }, [orders])

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders
    return orders.filter((o) => o.status === orderStatusFilter)
  }, [orders, orderStatusFilter])

  // 상품 페이지네이션 (페이지당 2개)
  const productTotalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE))
  const currentPage = Math.min(productPage, productTotalPages)
  const pagedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  )

  // 검색어가 바뀌면 첫 페이지로
  useEffect(() => {
    setProductPage(1)
  }, [productQuery])

  const handleDeleteProduct = async (id) => {
    if (!confirm('이 상품을 삭제할까요?')) return
    await deleteProduct(id)
    loadData()
  }

  const handleDeleteUser = async (id) => {
    if (!confirm('이 회원을 삭제할까요?')) return
    await deleteUser(id)
    loadData()
  }

  if (loading) {
    return <div className="admin admin--center">권한 확인 중...</div>
  }

  if (!isAdmin) {
    return (
      <div className="admin admin--center">
        <p>관리자만 접근할 수 있는 페이지입니다.</p>
        <button type="button" onClick={() => navigate('/')}>
          홈으로
        </button>
      </div>
    )
  }

  return (
    <div className="admin">
      <header className="admin__header">
        <div>
          <h1>관리자 대시보드</h1>
          <p className="admin__hello">{user.name}님, 반갑습니다.</p>
        </div>
        <Link to="/" className="admin__home">
          ← 쇼핑몰로
        </Link>
      </header>

      <section className="admin__stats">
        <div className="stat stat--primary">
          <span className="stat__label">총 상품</span>
          <span className="stat__value">{stats.productCount}</span>
          <span className="stat__unit">개</span>
        </div>
        <div className="stat">
          <span className="stat__label">총 재고</span>
          <span className="stat__value">{stats.totalStock.toLocaleString()}</span>
          <span className="stat__unit">개</span>
        </div>
        <div className="stat">
          <span className="stat__label">재고 자산가치</span>
          <span className="stat__value">{stats.inventoryValue.toLocaleString()}</span>
          <span className="stat__unit">원</span>
        </div>
        <div className="stat stat--primary">
          <span className="stat__label">총 회원</span>
          <span className="stat__value">{stats.userCount}</span>
          <span className="stat__unit">명</span>
        </div>
        <div className="stat">
          <span className="stat__label">관리자 / 일반</span>
          <span className="stat__value">
            {stats.adminCount}
            <small> / {stats.customerCount}</small>
          </span>
          <span className="stat__unit">명</span>
        </div>
        <div className="stat stat--primary">
          <span className="stat__label">총 주문</span>
          <span className="stat__value">{orders.length}</span>
          <span className="stat__unit">건</span>
        </div>
      </section>

      <nav className="admin__tabs">
        <button
          type="button"
          className={tab === 'products' ? 'is-active' : ''}
          onClick={() => setTab('products')}
        >
          상품 관리
        </button>
        <button
          type="button"
          className={tab === 'users' ? 'is-active' : ''}
          onClick={() => setTab('users')}
        >
          회원 관리
        </button>
        <button
          type="button"
          className={tab === 'orders' ? 'is-active' : ''}
          onClick={() => setTab('orders')}
        >
          주문 관리
        </button>
      </nav>

      {tab === 'products' && (
        <section className="admin__section">
          <div className="admin__section-head">
            <h2>상품 목록 ({filteredProducts.length})</h2>
              <div className="admin__section-actions">
                <input
                  className="admin__search"
                  placeholder="SKU·상품명·카테고리 검색"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                />
                <Link to="/admin/products/new" className="admin__new-btn">
                  + 새 상품 등록하기
                </Link>
              </div>
            </div>
            <table className="admin__table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>상품명</th>
                  <th>카테고리</th>
                  <th>가격</th>
                  <th>재고</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pagedProducts.map((p) => (
                  <tr key={p._id}>
                    <td>{p.sku}</td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{p.price?.toLocaleString()}원</td>
                    <td>
                      <span className={(p.stock ?? 0) === 0 ? 'admin__badge--out' : ''}>
                        {p.stock ?? 0}
                      </span>
                    </td>
                    <td>
                      <div className="admin__row-actions">
                        <Link
                          to={`/admin/products/${p._id}/edit`}
                          className="admin__edit"
                        >
                          수정
                        </Link>
                        <button
                          type="button"
                          className="admin__del"
                          onClick={() => handleDeleteProduct(p._id)}
                        >
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin__empty">
                      상품이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {filteredProducts.length > 0 && (
              <div className="admin__pagination">
                <button
                  type="button"
                  onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  이전
                </button>
                {Array.from({ length: productTotalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={n === currentPage ? 'is-active' : ''}
                    onClick={() => setProductPage(n)}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setProductPage((p) => Math.min(productTotalPages, p + 1))}
                  disabled={currentPage === productTotalPages}
                >
                  다음
                </button>
              </div>
            )}
        </section>
      )}

      {tab === 'users' && (
        <section className="admin__section">
          <div className="admin__section-head">
            <h2>회원 목록 ({filteredUsers.length})</h2>
            <input
              className="admin__search"
              placeholder="이메일·이름 검색"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
            />
          </div>
          <table className="admin__table">
            <thead>
              <tr>
                <th>이메일</th>
                <th>이름</th>
                <th>권한</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td>{u.email}</td>
                  <td>{u.name}</td>
                  <td>
                    <span
                      className={
                        u.user_type === 'admin'
                          ? 'admin__role admin__role--admin'
                          : 'admin__role'
                      }
                    >
                      {u.user_type}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin__del"
                      onClick={() => handleDeleteUser(u._id)}
                      disabled={u._id === user._id}
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="admin__empty">
                    회원이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'orders' && (
        <section className="admin__section">
          <div className="admin__section-head">
            <h2>주문 목록 ({filteredOrders.length})</h2>
          </div>

          <div className="admin__filters">
            <button
              type="button"
              className={orderStatusFilter === 'all' ? 'is-active' : ''}
              onClick={() => setOrderStatusFilter('all')}
            >
              전체 <span>{orderCounts.all}</span>
            </button>
            {ORDER_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                className={orderStatusFilter === s ? 'is-active' : ''}
                onClick={() => setOrderStatusFilter(s)}
              >
                {ORDER_STATUS_LABEL[s]} <span>{orderCounts[s]}</span>
              </button>
            ))}
          </div>

          <table className="admin__table">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>주문자</th>
                <th>상품</th>
                <th>금액</th>
                <th>주문일</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((o) => (
                <tr key={o._id}>
                  <td>{o.orderNo}</td>
                  <td>
                    {o.user?.name || '-'}
                    <br />
                    <span className="admin__muted">{o.user?.email}</span>
                  </td>
                  <td>
                    {o.items[0]?.name}
                    {o.items.length > 1 && ` 외 ${o.items.length - 1}건`}
                  </td>
                  <td>{o.totalPrice?.toLocaleString()}원</td>
                  <td className="admin__muted">
                    {new Date(o.createdAt).toLocaleDateString('ko-KR')}
                  </td>
                  <td>
                    <select
                      className={`admin__status-select admin__status-select--${o.status}`}
                      value={o.status}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_LABEL[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="admin__empty">
                    해당 상태의 주문이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}

export default Admin
