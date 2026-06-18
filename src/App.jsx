import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Products from './pages/Products'
import Customers from './pages/Customers'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"           element={<Dashboard />} />
          <Route path="/orders"     element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/products"   element={<Products />} />
          <Route path="/customers"  element={<Customers />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
