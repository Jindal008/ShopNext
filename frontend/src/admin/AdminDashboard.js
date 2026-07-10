import React, { useContext, useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const AdminDashboard = () => {
  const { user } = useContext(AuthContext)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [tooltip, setTooltip] = useState(null)
  const [modal, setModal] = useState(null)

  const handleMouseEnter = (type, data, e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setTooltip({
      type,
      data,
      x: rect.left + rect.width / 2,
      y: rect.bottom + 6
    })
  }

  const handleMouseLeave = () => {
    setTooltip(null)
  }

  const handleCellClick = (type, data) => {
    setModal({ type, data })
    setTooltip(null)
  }

  useEffect(() => {
    if (!user || user.role !== 'admin') return

    const fetchAllOrders = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return

        const res = await fetch('/api/orders', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Failed to fetch orders')
        setOrders(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAllOrders()
  }, [user])

  // Redirect if not logged in, or not an admin
  if (!user) {
    return <Navigate to='/login' replace />
  }

  if (user.role !== 'admin') {
    return <Navigate to='/' replace />
  }

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to update order status')
      
      // Update local state
      setOrders(orders.map(order => order._id === orderId ? { ...order, status: newStatus } : order))
      setSuccessMsg(`Order ${orderId} updated to ${newStatus} successfully!`)
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setError(err.message)
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to delete order ${orderId}?`)) return

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to delete order')

      // Update local state
      setOrders(orders.filter(order => order._id !== orderId))
      setSuccessMsg(`Order ${orderId} deleted successfully!`)
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      setError(err.message)
      setTimeout(() => setError(''), 3000)
    }
  }

  // Calculate statistics
  const totalOrders = orders.length
  const totalRevenue = orders
    .filter(order => order.status !== 'cancelled')
    .reduce((sum, order) => sum + (order.totalPrice || 0), 0)
  const pendingOrders = orders.filter(order => order.status === 'pending').length
  const deliveredOrders = orders.filter(order => order.status === 'delivered').length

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
      <div className='mx-auto max-w-7xl space-y-8'>
        {/* Header Block */}
        <div className='rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-700 px-6 py-8 text-white shadow-lg sm:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6'>
          <div>
            <h1 className='text-3xl font-bold'>Admin Dashboard</h1>
            <p className='mt-2 text-sm text-cyan-100'>Manage customer orders, track fulfillment states, and view total shop statistics.</p>
          </div>
          <div className='flex items-center gap-3'>
            <Link 
              to='/admin/users' 
              className='inline-flex items-center gap-2 bg-cyan-800 text-white hover:bg-cyan-900 px-5 py-3 rounded-2xl text-sm font-bold shadow-md transition duration-150 whitespace-nowrap border border-cyan-700'
            >
              <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z' />
              </svg>
              Manage Users
            </Link>
            <Link 
              to='/admin/add-product' 
              className='inline-flex items-center gap-2 bg-white text-cyan-700 hover:bg-cyan-50 px-5 py-3 rounded-2xl text-sm font-bold shadow-md transition duration-150 whitespace-nowrap'
            >
              <svg className='h-5 w-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M12 4v16m8-8H4' />
              </svg>
              Add New Product
            </Link>
          </div>
        </div>

        {/* Stats Blocks */}
        <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-4'>
          {/* Card 1 */}
          <div className='rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-200 hover:shadow-md'>
            <div className='text-xs font-bold uppercase tracking-wider text-gray-400'>Total Orders</div>
            <div className='mt-2 flex items-baseline gap-2'>
              <span className='text-3xl font-extrabold text-gray-800'>{totalOrders}</span>
            </div>
          </div>
          {/* Card 2 */}
          <div className='rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-200 hover:shadow-md'>
            <div className='text-xs font-bold uppercase tracking-wider text-gray-400'>Total Revenue</div>
            <div className='mt-2 flex items-baseline gap-2'>
              <span className='text-3xl font-extrabold text-blue-600'>Rs.{totalRevenue.toFixed(2)}</span>
              <span className='text-xs text-gray-400 font-semibold'>(excl. cancelled)</span>
            </div>
          </div>
          {/* Card 3 */}
          <div className='rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-200 hover:shadow-md'>
            <div className='text-xs font-bold uppercase tracking-wider text-gray-400'>Pending Orders</div>
            <div className='mt-2 flex items-baseline gap-2'>
              <span className='text-3xl font-extrabold text-yellow-600'>{pendingOrders}</span>
            </div>
          </div>
          {/* Card 4 */}
          <div className='rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-200 hover:shadow-md'>
            <div className='text-xs font-bold uppercase tracking-wider text-gray-400'>Delivered Orders</div>
            <div className='mt-2 flex items-baseline gap-2'>
              <span className='text-3xl font-extrabold text-green-600'>{deliveredOrders}</span>
            </div>
          </div>
        </div>

        {/* Feedback Messages */}
        {successMsg && (
          <div className='rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-green-800 shadow-sm transition duration-300'>
            <p className='text-sm font-semibold'>{successMsg}</p>
          </div>
        )}
        {error && (
          <div className='rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-red-800 shadow-sm transition duration-300'>
            <p className='text-sm font-semibold'>{error}</p>
          </div>
        )}

        {/* Orders Table Container */}
        <div className='rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8'>
          <h2 className='text-xl font-bold text-gray-800 mb-6'>All Customer Orders</h2>

          {loading ? (
            <div className='space-y-4 py-8'>
              {[1, 2, 3].map((i) => (
                <div key={i} className='animate-pulse flex flex-col sm:flex-row gap-4 border border-gray-100 rounded-2xl p-6'>
                  <div className='h-6 w-1/4 rounded bg-gray-200'></div>
                  <div className='h-6 w-1/4 rounded bg-gray-200'></div>
                  <div className='h-6 w-1/4 rounded bg-gray-200'></div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className='py-16 text-center text-gray-500'>
              <p className='text-lg font-semibold'>No orders exist in the system.</p>
            </div>
          ) : (
            <div className='overflow-x-auto rounded-2xl border border-gray-100'>
              <table className='w-full border-collapse text-left text-sm text-gray-600'>
                <thead className='bg-gray-50 border-b border-gray-100 text-xs font-bold uppercase tracking-wider text-gray-400'>
                  <tr>
                    <th className='px-6 py-4'>Order ID & Date</th>
                    <th className='px-6 py-4'>Customer Info</th>
                    <th className='px-6 py-4'>Items Ordered</th>
                    <th className='px-6 py-4'>Delivery Info</th>
                    <th className='px-6 py-4'>Total & Method</th>
                    <th className='px-6 py-4'>Status</th>
                    <th className='px-6 py-4 text-center'>Actions</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100 bg-white'>
                  {orders.map((order) => (
                    <tr key={order._id} className='transition hover:bg-gray-50/40'>
                      {/* Order ID & Date */}
                      <td className='px-6 py-4 whitespace-nowrap align-top'>
                        <div className='font-mono font-bold text-gray-800 text-xs'>{order._id}</div>
                        <div className='text-xs text-gray-400 mt-1'>
                          {new Date(order.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </div>
                      </td>
                      
                      {/* Customer Info */}
                      <td 
                        className='group px-6 py-4 align-top cursor-pointer hover:bg-cyan-50/70 transition duration-150 rounded-lg'
                        onMouseEnter={(e) => handleMouseEnter('user', order.userId, e)}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => handleCellClick('user', order.userId)}
                      >
                        <div className='font-semibold text-gray-800 group-hover:text-cyan-700 transition-colors'>{order.userId?.name || 'Unknown User'}</div>
                        <div className='text-xs text-gray-400'>{order.userId?.email || 'N/A'}</div>
                        <div className='text-[10px] text-cyan-600 mt-1 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-150'>Click for details</div>
                      </td>

                      {/* Items */}
                      <td 
                        className='group px-6 py-4 align-top cursor-pointer hover:bg-blue-50/70 transition duration-150 rounded-lg'
                        onMouseEnter={(e) => handleMouseEnter('items', order, e)}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => handleCellClick('items', order)}
                      >
                        <div className='space-y-1 max-w-[200px]'>
                          {order.items.map((item, idx) => (
                            <div key={idx} className='text-xs text-gray-700 leading-tight group-hover:text-blue-900 transition-colors'>
                              <span className='font-bold text-gray-800'>{item.quantity}x</span> {item.productId?.name || 'Unknown Item'}
                            </div>
                          ))}
                        </div>
                        <div className='text-[10px] text-blue-600 mt-1 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-150'>Click for details</div>
                      </td>

                      {/* Delivery Info */}
                      <td className='px-6 py-4 align-top'>
                        <div className='text-xs leading-normal max-w-[220px]'>
                          <p className='font-semibold text-gray-800'>{order.address?.fullName}</p>
                          <p className='text-gray-500 mt-0.5'>{order.address?.street}, {order.address?.city}</p>
                          <p className='text-gray-500'>{order.address?.state}, {order.address?.postalCode}, {order.address?.country}</p>
                        </div>
                      </td>

                      {/* Total & Method */}
                      <td className='px-6 py-4 whitespace-nowrap align-top'>
                        <div className='font-extrabold text-blue-600'>Rs.{order.totalPrice.toFixed(2)}</div>
                        <div className='text-xs text-gray-400 mt-1 font-medium capitalize'>
                          {order.paymentId === 'cash-on-delivery' ? 'COD' : 'UPI Online'}
                        </div>
                      </td>

                      {/* Status */}
                      <td className='px-6 py-4 whitespace-nowrap align-top'>
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className='px-6 py-4 whitespace-nowrap align-top'>
                        <div className='flex flex-col gap-2 items-center'>
                          <select 
                            value={order.status} 
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className='rounded-lg border border-gray-300 px-2 py-1 text-xs font-semibold focus:border-blue-500 focus:outline-none'
                          >
                            <option value='pending'>Pending</option>
                            <option value='shipped'>Shipped</option>
                            <option value='delivered'>Delivered</option>
                            <option value='cancelled'>Cancelled</option>
                          </select>
                          <button
                            onClick={() => handleDeleteOrder(order._id)}
                            className='rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100'
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div 
          className='pointer-events-none fixed z-50 w-72 rounded-2xl border border-cyan-100 bg-white/95 p-4 shadow-xl backdrop-blur-md transition-all duration-200'
          style={{
            top: tooltip.y,
            left: tooltip.x,
            transform: 'translate(-50%, 0)',
          }}
        >
          {tooltip.type === 'user' ? (
            <div className='space-y-3'>
              <div className='flex items-center gap-3'>
                <div className='flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-sm font-bold text-white shadow-sm'>
                  {tooltip.data?.name ? tooltip.data.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h4 className='font-bold text-gray-800'>{tooltip.data?.name || 'Unknown User'}</h4>
                  <p className='text-xs text-gray-400 capitalize'>{tooltip.data?.role || 'user'} Account</p>
                </div>
              </div>
              <div className='border-t border-gray-100 pt-2.5 space-y-1 text-xs text-gray-600'>
                <p><span className='font-semibold text-gray-400'>Email:</span> {tooltip.data?.email || 'N/A'}</p>
                <p><span className='font-semibold text-gray-400'>User ID:</span> <span className='font-mono'>{tooltip.data?._id || 'N/A'}</span></p>
                <p>
                  <span className='font-semibold text-gray-400'>Status:</span>{' '}
                  <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${tooltip.data?.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {tooltip.data?.verified ? 'Verified' : 'Pending'}
                  </span>
                </p>
              </div>
            </div>
          ) : (
            <div className='space-y-3'>
              <h4 className='font-bold text-gray-800 border-b border-gray-100 pb-1.5 text-sm'>Order Items Breakdown</h4>
              <div className='space-y-2 max-h-48 overflow-y-auto pr-1'>
                {tooltip.data?.items.map((item, idx) => (
                  <div key={idx} className='flex items-center justify-between text-xs'>
                    <div className='truncate max-w-[160px]'>
                      <span className='font-bold text-gray-800'>{item.quantity}x</span> {item.productId?.name || 'Unknown Item'}
                      {item.productId?.category && (
                        <span className='block text-[10px] text-gray-400 capitalize'>{item.productId.category}</span>
                      )}
                    </div>
                    <span className='font-bold text-gray-700'>Rs.{(item.quantity * item.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className='border-t border-gray-100 pt-2.5 flex items-center justify-between text-xs'>
                <span className='font-semibold text-gray-500'>Order Total</span>
                <span className='font-bold text-blue-600'>Rs.{tooltip.data?.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div 
          className='fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-sm transition-all duration-300'
          onClick={() => setModal(null)}
        >
          <div 
            className='relative w-full max-w-lg rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl transition-all duration-300 transform scale-100'
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button 
              onClick={() => setModal(null)}
              className='absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition'
            >
              &times;
            </button>

            {modal.type === 'user' ? (
              <div className='space-y-6'>
                <div className='flex flex-col items-center text-center pb-4 border-b border-gray-100'>
                  <div className='flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-2xl font-bold text-white shadow-md'>
                    {modal.data?.name ? modal.data.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <h3 className='mt-4 text-xl font-bold text-gray-800'>{modal.data?.name || 'Unknown User'}</h3>
                  <p className='text-sm text-gray-500 capitalize'>{modal.data?.role || 'user'} Account</p>
                </div>
                
                <div className='space-y-4 text-sm'>
                  <div className='grid grid-cols-3 gap-2 py-2 border-b border-gray-50'>
                    <span className='font-semibold text-gray-400'>User ID</span>
                    <span className='col-span-2 font-mono text-gray-800 break-all'>{modal.data?._id || 'N/A'}</span>
                  </div>
                  <div className='grid grid-cols-3 gap-2 py-2 border-b border-gray-50'>
                    <span className='font-semibold text-gray-400'>Email Address</span>
                    <span className='col-span-2 text-gray-800 break-all'>{modal.data?.email || 'N/A'}</span>
                  </div>
                  <div className='grid grid-cols-3 gap-2 py-2 border-b border-gray-50'>
                    <span className='font-semibold text-gray-400'>Role</span>
                    <span className='col-span-2 text-gray-800 capitalize'>{modal.data?.role || 'user'}</span>
                  </div>
                  <div className='grid grid-cols-3 gap-2 py-2 border-b border-gray-50'>
                    <span className='font-semibold text-gray-400'>Verification Status</span>
                    <span className='col-span-2'>
                      <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${modal.data?.verified ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-yellow-100 text-yellow-800 border border-yellow-200'}`}>
                        {modal.data?.verified ? 'Verified' : 'Pending verification'}
                      </span>
                    </span>
                  </div>
                </div>
                
                <div className='flex justify-end pt-4'>
                  <button 
                    onClick={() => setModal(null)}
                    className='rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition'
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className='space-y-6'>
                <div className='border-b border-gray-100 pb-4'>
                  <h3 className='text-xl font-bold text-gray-800'>Order Items Breakdown</h3>
                  <p className='text-xs text-gray-400 mt-1 font-semibold uppercase tracking-wider'>Order ID: <span className='font-mono'>{modal.data?._id}</span></p>
                </div>

                <div className='space-y-4 max-h-[350px] overflow-y-auto pr-1'>
                  {modal.data?.items.map((item, idx) => (
                    <div key={idx} className='flex items-center justify-between border-b border-gray-50 pb-3 last:border-0 last:pb-0'>
                      <div className='flex items-center gap-3'>
                        <div className='flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-xs font-semibold text-gray-600 overflow-hidden border border-gray-100 shadow-sm'>
                          {item.productId?.imageUrl ? (
                            <img src={item.productId.imageUrl} alt={item.productId.name} className='h-full w-full object-cover' />
                          ) : (
                            <span className='text-xs'>Item</span>
                          )}
                        </div>
                        <div>
                          <h5 className='text-sm font-bold text-gray-800'>{item.productId?.name || 'Unknown Product'}</h5>
                          <p className='text-xs text-gray-400 capitalize'>{item.productId?.category || 'General'}</p>
                          <p className='text-xs text-gray-500 mt-0.5'>Qty: {item.quantity} × Rs.{item.price.toFixed(2)}</p>
                        </div>
                      </div>
                      <span className='text-sm font-bold text-gray-800'>Rs.{(item.quantity * item.price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className='rounded-2xl bg-gray-50 p-4 space-y-2 border border-gray-100/50'>
                  <div className='flex items-center justify-between text-xs text-gray-500'>
                    <span>Payment Method</span>
                    <span className='font-bold text-gray-700 capitalize'>{modal.data?.paymentId === 'cash-on-delivery' ? 'COD' : 'UPI Online'}</span>
                  </div>
                  <div className='flex items-center justify-between text-xs text-gray-500'>
                    <span>Order Status</span>
                    <span className='font-bold text-gray-700 capitalize'>{modal.data?.status}</span>
                  </div>
                  <div className='border-t border-gray-200/60 pt-2.5 flex items-center justify-between'>
                    <span className='text-sm font-bold text-gray-800'>Grand Total</span>
                    <span className='text-lg font-black text-blue-600'>Rs.{modal.data?.totalPrice.toFixed(2)}</span>
                  </div>
                </div>

                <div className='flex justify-end gap-3 pt-2'>
                  <button 
                    onClick={() => setModal(null)}
                    className='rounded-xl bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200 transition'
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
