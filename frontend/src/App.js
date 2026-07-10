import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './component/Navbar'
import Footer from './component/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Disclaimer from './pages/Disclaimer'
import ReturnPolicy from './pages/ReturnPolicy'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyOtp from './pages/VerifyOtp'
import ResendOtp from './pages/ResendOtp'
import ProductDetail from './pages/ProductDetail'
import UserProfile from './pages/UserProfile'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import AdminDashboard from './admin/AdminDashboard'
import AddProduct from './admin/AddProduct'
import UserInfoAdmin from './admin/UserInfoAdmin'

const App = () => {
  return (
    <Router>
      <Navbar />
      <div className='min-h-[82vh] bg-gradient-to-br from-blue-50 via-white to-cyan-50'>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/about' element={<About />} />
          <Route path='/disclaimer' element={<Disclaimer />} />
          <Route path='/returnpolicy' element={<ReturnPolicy />} />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/verify-otp' element={<VerifyOtp />} />
          <Route path='/resend-otp' element={<ResendOtp />} />
          <Route path='/products/:id' element={<ProductDetail />} />
          <Route path='/profile' element={<UserProfile />} />
          <Route path='/cart' element={<Cart />} />
          <Route path='/checkout' element={<Checkout />} />
          <Route path='/admin' element={<AdminDashboard />} />
          <Route path='/admin/add-product' element={<AddProduct />} />
          <Route path='/admin/users' element={<UserInfoAdmin />} />
        </Routes>
      </div>
      <Footer />
    </Router>
  )
}

export default App
