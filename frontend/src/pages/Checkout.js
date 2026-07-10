import React, { useState, useContext } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate } from 'react-router-dom'
import { clearCart } from '../redux/cratslice'
import { AuthContext } from '../context/AuthContext'

const Checkout = () => {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const cartItems = useSelector((state) => state.cart?.items || [])
  const [formData, setFormData] = useState({
    fullName: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    paymentId: 'cash-on-delivery',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Redirect if not logged in
  if (!user) {
    return <Navigate to='/login' replace />
  }

  const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const createOrderInDatabase = async (token, payload) => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.message || 'Order could not be placed')
    return data
  }

  const loadRazorpayScript = async () => {
    if (window.Razorpay) return

    const existingScript = document.getElementById('razorpay-script')
    if (existingScript) {
      await new Promise((resolve, reject) => {
        existingScript.addEventListener('load', () => resolve(), { once: true })
        existingScript.addEventListener('error', () => reject(new Error('Razorpay SDK failed to load')), { once: true })
      })
      return
    }

    await new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.id = 'razorpay-script'
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Razorpay SDK failed to load'))
      document.body.appendChild(script)
    })
  }

  const placeOrder = async (paymentType = 'cash-on-delivery') => {
    const token = localStorage.getItem('token')
    if (!token) {
      throw new Error('Please log in before placing an order.')
    }

    const payload = {
      items: cartItems.map((item) => ({
        productId: item._id || item.id,
        quantity: Number(item.quantity) || 1,
        price: Number(item.price) || 0,
      })),
      totalPrice: subtotal,
      address: {
        fullName: formData.fullName,
        street: formData.street,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
        country: formData.country,
      },
      paymentId: paymentType,
    }

    if (paymentType === 'cash-on-delivery') {
      return createOrderInDatabase(token, payload)
    }

    if (paymentType !== 'upi') {
      throw new Error('Only UPI payments are supported online.')
    }

    await loadRazorpayScript()

    const paymentRes = await fetch('/api/payments/order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ amount: subtotal }),
    })

    const paymentData = await paymentRes.json().catch(() => ({}))
    if (!paymentRes.ok) throw new Error(paymentData.message || 'Payment gateway could not be initialized')

    const openRazorpayCheckout = async () => {
      return new Promise((resolve, reject) => {
        const options = {
          key: paymentData.key || 'rzp_test_demo',
          amount: paymentData.amount,
          currency: paymentData.currency || 'INR',
          name: 'ShopNext',
          description: 'Order Payment',
          order_id: paymentData.id,
          method: 'upi',
          methods: {
            upi: true,
            card: false,
            netbanking: false,
            wallet: false,
            emi: false,
          },
          handler: async (response) => {
            try {
              const orderData = await createOrderInDatabase(token, {
                ...payload,
                paymentId: 'upi',
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              })
              resolve(orderData)
            } catch (err) {
              reject(err)
            }
          },
          prefill: {
            name: formData.fullName,
            email: localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')).email : '',
            contact: '',
          },
          theme: {
            color: '#2563eb',
          },
        }

        const rzp = new window.Razorpay(options)
        rzp.on('payment.failed', (resp) => {
          reject(new Error(resp.error?.description || 'Payment failed. Please try again.'))
        })
        rzp.open()
      })
    }

    return openRazorpayCheckout()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!cartItems.length) {
      setError('Your cart is empty.')
      return
    }

    try {
      setLoading(true)
      await placeOrder(formData.paymentId)
      dispatch(clearCart())
      setSuccess('Order placed successfully!')
      setTimeout(() => navigate('/profile'), 1200)
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-7xl rounded-3xl border border-blue-100 bg-white p-6 shadow-xl sm:p-8 lg:p-10'>
        <div className='grid gap-8 lg:grid-cols-[0.95fr_0.75fr]'>
          <form onSubmit={handleSubmit} className='space-y-4'>
            <h1 className='text-3xl font-bold text-gray-800'>Checkout</h1>
            <p className='text-sm text-gray-600'>Enter your delivery details and confirm your order.</p>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Full name</label>
                <input name='fullName' value={formData.fullName} onChange={handleChange} required className='w-full rounded-xl border border-gray-300 px-4 py-3' />
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Street</label>
                <input name='street' value={formData.street} onChange={handleChange} required className='w-full rounded-xl border border-gray-300 px-4 py-3' />
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>City</label>
                <input name='city' value={formData.city} onChange={handleChange} required className='w-full rounded-xl border border-gray-300 px-4 py-3' />
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>State</label>
                <input name='state' value={formData.state} onChange={handleChange} required className='w-full rounded-xl border border-gray-300 px-4 py-3' />
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Postal code</label>
                <input name='postalCode' value={formData.postalCode} onChange={handleChange} required className='w-full rounded-xl border border-gray-300 px-4 py-3' />
              </div>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>Country</label>
                <input name='country' value={formData.country} onChange={handleChange} required className='w-full rounded-xl border border-gray-300 px-4 py-3' />
              </div>
            </div>

            <div>
              <label className='mb-1 block text-sm font-medium text-gray-700'>Payment method</label>
              <select name='paymentId' value={formData.paymentId} onChange={handleChange} className='w-full rounded-xl border border-gray-300 px-4 py-3'>
                <option value='cash-on-delivery'>Cash on Delivery</option>
                <option value='upi'>UPI (Razorpay)</option>
              </select>
              <p className='mt-2 text-sm text-gray-500'>Choose cash on delivery or pay online with UPI through Razorpay.</p>
            </div>

            {error && <p className='text-sm text-red-600'>{error}</p>}
            {success && <p className='text-sm text-green-600'>{success}</p>}

            <button type='submit' disabled={loading} className='w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400'>
              {loading ? 'Placing order...' : 'Place order'}
            </button>
          </form>

          <div className='rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-5 shadow-sm'>
            <h2 className='text-xl font-semibold text-gray-800'>Order summary</h2>
            <div className='mt-4 space-y-3 text-sm text-gray-700'>
              {cartItems.map((item) => (
                <div key={item._id || item.id} className='flex items-center justify-between'>
                  <span>{item.name} × {item.quantity}</span>
                  <span>Rs.{((Number(item.price) || 0) * (item.quantity || 1)).toFixed(2)}</span>
                </div>
              ))}
              <div className='border-t border-gray-300 pt-3 text-base font-semibold text-gray-800'>
                <div className='flex items-center justify-between'>
                  <span>Total</span>
                  <span>Rs.{subtotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
