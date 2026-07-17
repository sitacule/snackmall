// API가 배열이 아닌 값(HTML 에러 페이지, 에러 객체 등)을 반환해도
// .map() 크래시로 화면이 통째로 죽지 않도록 방어한다.
export const toArray = (data) => (Array.isArray(data) ? data : [])
