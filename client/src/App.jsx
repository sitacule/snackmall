import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Admin from './pages/Admin'
import ProductNew from './pages/ProductNew'
import ProductEdit from './pages/ProductEdit'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderComplete from './pages/OrderComplete'
import OrderFail from './pages/OrderFail'
import Orders from './pages/Orders'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-complete/:id" element={<OrderComplete />} />
      <Route path="/order-fail" element={<OrderFail />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/products/new" element={<ProductNew />} />
      <Route path="/admin/products/:id/edit" element={<ProductEdit />} />
    </Routes>
  )
}

export default App
