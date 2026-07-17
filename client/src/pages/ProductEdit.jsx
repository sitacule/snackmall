import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ProductForm from '../components/ProductForm'
import { getProduct, updateProduct } from '../api/products'

function ProductEdit() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user, loading } = useAuth()
  const [initialValues, setInitialValues] = useState(null)
  const [loadError, setLoadError] = useState(null)

  const isAdmin = user?.user_type === 'admin'

  useEffect(() => {
    if (!isAdmin) return
    getProduct(id)
      .then((p) =>
        setInitialValues({
          sku: p.sku ?? '',
          name: p.name ?? '',
          price: p.price != null ? String(p.price) : '',
          category: p.category ?? '',
          stock: p.stock != null ? String(p.stock) : '',
          image: p.image ?? '',
          description: p.description ?? '',
        })
      )
      .catch((err) => setLoadError(err.response?.data?.message || err.message))
  }, [isAdmin, id])

  if (loading) {
    return <div className="pnew pnew--center">권한 확인 중...</div>
  }

  if (!isAdmin) {
    return (
      <div className="pnew pnew--center">
        <p>관리자만 접근할 수 있는 페이지입니다.</p>
        <button type="button" onClick={() => navigate('/')}>
          홈으로
        </button>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="pnew pnew--center">
        <p>상품을 불러오지 못했습니다: {loadError}</p>
        <button type="button" onClick={() => navigate('/admin')}>
          대시보드로
        </button>
      </div>
    )
  }

  if (!initialValues) {
    return <div className="pnew pnew--center">상품 정보를 불러오는 중...</div>
  }

  const handleUpdate = async (payload) => {
    await updateProduct(id, payload)
    alert('상품이 수정되었습니다.')
    navigate('/admin')
  }

  return (
    <ProductForm
      initialValues={initialValues}
      heading="상품 수정"
      desc="상품 정보를 수정하세요."
      submitLabel="수정 저장"
      submittingLabel="저장 중..."
      onSubmit={handleUpdate}
    />
  )
}

export default ProductEdit
