import { useEffect, useState } from 'react'
import { getMe } from '../api/auth'
import { getToken, clearToken } from '../lib/auth'

// 토큰이 있으면 유저 정보를 불러오고, 로그아웃까지 관리하는 공용 훅
export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!getToken()) {
      setLoading(false)
      return
    }
    getMe()
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  const logout = () => {
    clearToken() // 토큰 삭제 + auth-change 이벤트 → 장바구니 화면 비움
    setUser(null)
  }

  return { user, loading, logout }
}
