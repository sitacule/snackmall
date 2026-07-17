import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCloudinaryUpload } from '../hooks/useCloudinaryUpload'
import './ProductForm.css'

const CATEGORIES = ['신상품', 'BEST', '사무실간식', '건강간식']

// 등록/수정에서 공용으로 쓰는 상품 폼.
// onSubmit(payload)는 API 호출 + 이동을 담당하고, 실패 시 throw 하면 여기서 에러를 표시한다.
function ProductForm({ initialValues, heading, desc, submitLabel, submittingLabel, onSubmit }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialValues)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const { open: openUpload, ready: uploadReady, configured: uploadConfigured } =
    useCloudinaryUpload((url) => setForm((prev) => ({ ...prev, image: url })))

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const removeImage = () => setForm((prev) => ({ ...prev, image: '' }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({
        sku: form.sku,
        name: form.name,
        price: Number(form.price),
        category: form.category,
        image: form.image || undefined,
        description: form.description || undefined,
        stock: form.stock ? Number(form.stock) : undefined,
      })
    } catch (err) {
      setError(err.response?.data?.message || err.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="pnew">
      <div className="pnew__card">
        <header className="pnew__head">
          <div>
            <Link to="/admin" className="pnew__back">
              ← 대시보드
            </Link>
            <h1 className="pnew__title">{heading}</h1>
            <p className="pnew__desc">{desc}</p>
          </div>
        </header>

        <form className="pnew__form" onSubmit={handleSubmit}>
          <div className="pnew__grid">
            <div className="pnew__preview">
              {form.image ? (
                <img src={form.image} alt="미리보기" />
              ) : (
                <span className="pnew__preview-empty">🍩</span>
              )}
              <p className="pnew__preview-caption">이미지 미리보기</p>
            </div>

            <div className="pnew__fields">
              <div className="pnew__row">
                <label className="pnew__field">
                  <span>
                    SKU <em>*</em>
                  </span>
                  <input
                    name="sku"
                    placeholder="예: SNK-CHOCO-001"
                    value={form.sku}
                    onChange={handleChange}
                    required
                  />
                  <small>영문·숫자 고유 코드 (자동 대문자 변환)</small>
                </label>

                <label className="pnew__field">
                  <span>
                    카테고리 <em>*</em>
                  </span>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="" disabled>
                      선택하세요
                    </option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="pnew__field">
                <span>
                  상품명 <em>*</em>
                </span>
                <input
                  name="name"
                  placeholder="상품 이름을 입력하세요"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="pnew__row">
                <label className="pnew__field">
                  <span>
                    가격 <em>*</em>
                  </span>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                  <small>원 단위</small>
                </label>

                <label className="pnew__field">
                  <span>재고</span>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={form.stock}
                    onChange={handleChange}
                  />
                  <small>미입력 시 0</small>
                </label>
              </div>

              <div className="pnew__field">
                <span>상품 이미지</span>
                {uploadConfigured ? (
                  <div className="pnew__upload">
                    <button
                      type="button"
                      className="pnew__upload-btn"
                      onClick={openUpload}
                      disabled={!uploadReady}
                    >
                      {uploadReady
                        ? form.image
                          ? '이미지 변경'
                          : '이미지 업로드'
                        : '위젯 불러오는 중...'}
                    </button>
                    {form.image && (
                      <button
                        type="button"
                        className="pnew__upload-remove"
                        onClick={removeImage}
                      >
                        제거
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <input
                      name="image"
                      placeholder="https://..."
                      value={form.image}
                      onChange={handleChange}
                    />
                    <small>
                      Cloudinary 환경변수를 설정하면 업로드 위젯을 사용할 수 있습니다.
                    </small>
                  </>
                )}
              </div>

              <label className="pnew__field">
                <span>설명</span>
                <textarea
                  name="description"
                  rows={3}
                  placeholder="상품 설명을 입력하세요"
                  value={form.description}
                  onChange={handleChange}
                />
              </label>
            </div>
          </div>

          {error && <p className="pnew__error">{error}</p>}

          <div className="pnew__actions">
            <button
              type="button"
              className="pnew__btn pnew__btn--ghost"
              onClick={() => navigate('/admin')}
            >
              취소
            </button>
            <button type="submit" className="pnew__btn pnew__btn--primary" disabled={submitting}>
              {submitting ? submittingLabel : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm
