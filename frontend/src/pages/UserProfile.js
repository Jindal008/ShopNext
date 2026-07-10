import React, { useContext, useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const UserProfile = () => {
  const { user, refreshUser } = useContext(AuthContext)
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [ordersError, setOrdersError] = useState('')

  useEffect(() => {
    if (refreshUser) {
      refreshUser()
    }
  }, [refreshUser])

  useEffect(() => {
    if (!user) return

    const fetchMyOrders = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return

        const res = await fetch('/api/orders/myorders', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Failed to retrieve your orders')
        setOrders(data)
      } catch (err) {
        setOrdersError(err.message)
      } finally {
        setLoadingOrders(false)
      }
    }

    fetchMyOrders()
  }, [user])

  if (!user) {
    return <Navigate to='/login' replace />
  }

  console.log(user);

  const safeInfo = [
    { label: 'Full Name', value: user.name || 'Not provided' },
    { label: 'Email', value: user.email || 'Not provided' },
    { label: 'Account Role', value: user.role },
    { label: 'Status', value: user.verified ? 'Verified' : 'Pending verification' },
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'shipped':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    }
  }

  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-6xl space-y-8'>
        {/* Header Block */}
        <div className='rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-8 text-white shadow-lg sm:px-8'>
          <h1 className='text-3xl font-bold'>My Profile</h1>
          <p className='mt-2 text-sm text-blue-100'>Manage your account details and view your order history.</p>
        </div>

        {/* Profile Details Block */}
        <div className='grid gap-6 lg:grid-cols-[0.8fr_1.2fr]'>
          <div className='flex flex-col items-center justify-center rounded-3xl border border-blue-100 bg-blue-50/50 p-8 text-center shadow-sm backdrop-blur-sm'>
            <div className='flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-3xl font-bold text-white shadow-md'>
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <h2 className='mt-5 text-2xl font-bold text-gray-800'>{user.name || 'User'}</h2>
            <p className='mt-1 text-sm text-gray-500 capitalize'>{user.role} Account</p>
            <p className='mt-3 text-xs text-gray-400'>Member since: {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}</p>
          </div>

          <div className='rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8'>
            <h3 className='text-lg font-semibold text-gray-800 mb-4'>Account Overview</h3>
            <div className='grid gap-4 sm:grid-cols-2'>
              {safeInfo.map((item) => (
                <div key={item.label} className='rounded-2xl border border-gray-100 bg-gray-50/50 p-4 transition duration-200 hover:border-blue-100 hover:bg-white hover:shadow-sm'>
                  <p className='text-xs font-semibold uppercase tracking-wider text-gray-400'>{item.label}</p>
                  <p className='mt-1.5 text-sm font-bold text-gray-800'>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order History Section */}
        <div className='rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8'>
          <h2 className='text-2xl font-bold text-gray-800 mb-6'>Order History</h2>

          {loadingOrders ? (
            <div className='space-y-4 py-8'>
              {[1, 2].map((i) => (
                <div key={i} className='animate-pulse rounded-2xl border border-gray-100 p-6 space-y-4'>
                  <div className='h-4 w-1/4 rounded bg-gray-200'></div>
                  <div className='h-8 w-1/2 rounded bg-gray-200'></div>
                  <div className='h-4 w-1/3 rounded bg-gray-200'></div>
                </div>
              ))}
            </div>
          ) : ordersError ? (
            <div className='rounded-2xl border border-red-100 bg-red-50 p-4 text-center text-red-800'>
              <p className='font-medium'>{ordersError}</p>
            </div>
          ) : orders.length === 0 ? (
            <div className='rounded-2xl border border-dashed border-gray-300 py-16 text-center'>
              <svg className='mx-auto h-16 w-16 text-gray-400' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='1.5' d='M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z' />
              </svg>
              <h3 className='mt-4 text-lg font-semibold text-gray-800'>No orders placed yet</h3>
              <p className='mt-2 text-sm text-gray-500'>You haven't made any purchases with ShopNext yet.</p>
              <Link to='/' className='mt-6 inline-flex items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700'>
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className='space-y-6'>
              {orders.map((order) => (
                <div key={order._id} className='overflow-hidden rounded-2xl border border-gray-100 bg-white transition duration-300 hover:border-blue-100 hover:shadow-md'>
                  {/* Order Top Bar */}
                  <div className='flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 bg-gray-50/50 px-6 py-4'>
                    <div className='space-y-1'>
                      <span className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Order ID</span>
                      <p className='text-sm font-mono font-semibold text-gray-800'>{order._id}</p>
                    </div>
                    <div className='space-y-1 sm:text-right'>
                      <span className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Placed On</span>
                      <p className='text-sm font-semibold text-gray-700'>
                        {new Date(order.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide shadow-sm ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>

                  {/* Order Body */}
                  <div className='p-6'>
                    <div className='grid gap-6 md:grid-cols-[1.4fr_0.80fr]'>
                      {/* Products */}
                      <div className='space-y-4'>
                        <h4 className='text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2'>Items Ordered</h4>
                        {order.items.map((item, idx) => (
                          <div key={idx} className='flex items-center justify-between border-b border-gray-50 pb-3 last:border-0 last:pb-0'>
                            <div className='flex items-center gap-3'>
                              <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-xs font-semibold text-gray-600 overflow-hidden'>
                                {item.productId?.imageUrl ? (
                                  <img src={item.productId.imageUrl} alt={item.productId.name} className='h-full w-full object-cover' />
                                ) : (
                                  <span className='text-xs'>Item</span>
                                )}
                              </div>
                              <div>
                                <h5 className='text-sm font-semibold text-gray-800'>{item.productId?.name || 'Unknown Product'}</h5>
                                <p className='text-xs text-gray-500'>Qty: {item.quantity} × Rs.{item.price.toFixed(2)}</p>
                              </div>
                            </div>
                            <span className='text-sm font-bold text-gray-700'>Rs.{(item.quantity * item.price).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Summary & Shipping Details */}
                      <div className='rounded-2xl bg-gray-50/70 p-5 space-y-4 border border-gray-100/50'>
                        <div>
                          <h5 className='text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5'>Shipping Address</h5>
                          <p className='text-xs font-bold text-gray-700'>{order.address?.fullName}</p>
                          <p className='text-xs text-gray-600 mt-0.5'>{order.address?.street}, {order.address?.city}</p>
                          <p className='text-xs text-gray-600'>{order.address?.state}, {order.address?.postalCode}, {order.address?.country}</p>
                        </div>

                        <div className='border-t border-gray-200/60 pt-3 flex items-center justify-between'>
                          <span className='text-xs font-semibold uppercase tracking-wider text-gray-400'>Payment Method</span>
                          <span className='text-xs font-bold text-gray-700 capitalize'>{order.paymentId === 'cash-on-delivery' ? 'COD' : 'UPI Online'}</span>
                        </div>

                        <div className='border-t border-gray-200/60 pt-3 flex items-center justify-between'>
                          <span className='text-sm font-semibold text-gray-800'>Total Price</span>
                          <span className='text-base font-black text-blue-600'>Rs.{order.totalPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserProfile
