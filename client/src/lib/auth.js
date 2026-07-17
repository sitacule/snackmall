// 토큰 관리 + 로그인/로그아웃 시 'auth-change' 이벤트 발생.
// CartContext 등이 이 이벤트를 구독해 장바구니를 재동기화한다.

export const getToken = () => localStorage.getItem('token')

export const setToken = (token) => {
  localStorage.setItem('token', token)
  window.dispatchEvent(new Event('auth-change'))
}

export const clearToken = () => {
  localStorage.removeItem('token')
  window.dispatchEvent(new Event('auth-change'))
}
