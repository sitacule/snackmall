import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { setToken } from '../lib/auth'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(() => localStorage.getItem('savedEmail') || '')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(() => !!localStorage.getItem('savedEmail'))
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const { token } = await login({ email, password })
      setToken(token)

      if (remember) localStorage.setItem('savedEmail', email)
      else localStorage.removeItem('savedEmail')

      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="email">이메일</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-submit" disabled={submitting}>
            {submitting ? '로그인 중...' : '로그인하기'}
          </button>

          {error && <p className="login-error">{error}</p>}

          <div className="login-footer">
            <label className="login-remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              아이디저장
            </label>

            <div className="login-links">
              <a href="#">아이디/비밀번호를 잊으셨나요?</a>
              <div className="login-links__signup">
                처음이신가요?
                <Link to="/signup">회원가입</Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login
