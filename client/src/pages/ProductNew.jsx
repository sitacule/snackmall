import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import ProductForm from '../components/ProductForm'
import { createProduct } from '../api/products'

const emptyForm = {
  sku: '',
  name: '',
  price: '',
  category: '',
  stock: '',
  image: '',
  description: '',
}

function ProductNew() {
  const navigate = useNavigate()
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="pnew pnew--center">권한 확인 중...</div>
  }

  if (user?.user_type !== 'admin') {
    return (
      <div className="pnew pnew--center">
        <p>관리자만 접근할 수 있는 페이지입니다.</p>
        <button type="button" onClick={() => navigate('/')}>
          홈으로
        </button>
      </div>
    )
  }

  const handleCreate = async (payload) => {
    await createProduct(payload)
    alert('상품이 등록되었습니다.')
    navigate('/admin')
  }

  return (
    <ProductForm
      initialValues={emptyForm}
      heading="새 상품 등록"
      desc="스낵몰에 판매할 상품 정보를 입력하세요."
      submitLabel="상품 등록"
      submittingLabel="등록 중..."
      onSubmit={handleCreate}
    />
  )
}

export default ProductNew
