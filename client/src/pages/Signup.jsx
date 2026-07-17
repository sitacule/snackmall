import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createUser } from '../api/users'
import './Signup.css'

const initialForm = {
  email: '',
  password: '',
  passwordConfirm: '',
  name: '',
  address: '',
}

function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (form.password !== form.passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }

    setSubmitting(true)
    try {
      await createUser({
        email: form.email,
        password: form.password,
        name: form.name,
        address: form.address || undefined,
      })
      alert('회원가입이 완료되었습니다.')
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="signup-page">
      <div className="signup-card">
        <Link to="/" className="signup-card__close" aria-label="닫기">
          ×
        </Link>
        <h2 className="signup-card__title">회원가입</h2>

        <div className="signup-card__avatar">
          <div className="signup-card__avatar-circle">
            <span>👤</span>
            <span className="signup-card__avatar-camera">📷</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="signup-field">
            <input
              type="email"
              name="email"
              placeholder="이메일"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="signup-field">
            <input
              type="password"
              name="password"
              placeholder="비밀번호"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="signup-field">
            <input
              type="password"
              name="passwordConfirm"
              placeholder="비밀번호 확인"
              value={form.passwordConfirm}
              onChange={handleChange}
              required
            />
            <p className="signup-field__hint">
              8자리 이상의 대소문자, 숫자, 특수문자를 사용해 주세요.
            </p>
          </div>

          <div className="signup-field">
            <label>
              이름<span className="required">*</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="이름을(를) 입력하세요"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="signup-field">
            <label>주소</label>
            <input
              type="text"
              name="address"
              placeholder="주소"
              value={form.address}
              onChange={handleChange}
            />
          </div>

          {error && <p className="signup-error">{error}</p>}

          <button type="submit" className="signup-submit" disabled={submitting}>
            {submitting ? '가입 중...' : '가입하기'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Signup
