import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { addToCart, clearCart, decreaseQuantity, removeFromCart } from '../redux/cratslice'

const Cart = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const cartItems = useSelector((state) => state.cart?.items || [])

  const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0)

  const increaseQty = (item) => {
    dispatch(addToCart(item))
  }

  const decreaseQty = (item) => {
    dispatch(decreaseQuantity(item._id || item.id))
  }

  const removeItem = (itemId) => {
    dispatch(removeFromCart(itemId))
  }

  const clearAll = () => {
    dispatch(clearCart())
  }

  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-7xl rounded-3xl border border-blue-100 bg-white p-6 shadow-xl sm:p-8 lg:p-10'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-3xl font-bold text-gray-800'>Your cart</h1>
            <p className='mt-2 text-sm text-gray-600'>Review your selected products and continue to checkout.</p>
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={clearAll}
              className='rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50'
            >
              Clear cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className='mt-8 rounded-2xl border border-dashed border-blue-200 bg-blue-50 p-8 text-center'>
            <h2 className='text-xl font-semibold text-gray-800'>Your cart is empty</h2>
            <p className='mt-2 text-sm text-gray-600'>Add a few products to get started.</p>
            <Link
              to='/'
              className='mt-5 inline-flex rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700'
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className='mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]'>
            <div className='space-y-4'>
              {cartItems.map((item) => (
                <div key={item._id || item.id} className='flex flex-col gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center'>
                  <img
                    src={item.imageUrl || item.image || item.images?.[0] || 'https://via.placeholder.com/220x220?text=No+Image'}
                    alt={item.name || 'Product'}
                    className='h-24 w-full rounded-xl object-cover sm:h-24 sm:w-24'
                  />
                  <div className='flex-1'>
                    <h3 className='text-lg font-semibold text-gray-800'>{item.name}</h3>
                    <p className='mt-1 text-sm text-gray-600'>Rs.{Number(item.price) || 0}</p>
                  </div>
                  <div className='flex flex-wrap items-center gap-3 sm:justify-end'>
                    <div className='flex items-center rounded-xl border border-gray-300 bg-white'>
                      <button
                        onClick={() => decreaseQty(item)}
                        className='px-3 py-2 text-lg font-semibold text-gray-700 transition hover:bg-gray-100'
                      >
                        −
                      </button>
                      <span className='min-w-[2rem] text-center text-sm font-semibold text-gray-800'>{item.quantity}</span>
                      <button
                        onClick={() => increaseQty(item)}
                        className='px-3 py-2 text-lg font-semibold text-gray-700 transition hover:bg-gray-100'
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item._id || item.id)}
                      className='rounded-xl border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-white'
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className='rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-5 shadow-sm'>
              <h2 className='text-xl font-semibold text-gray-800'>Order summary</h2>
              <div className='mt-4 space-y-3 text-sm text-gray-700'>
                <div className='flex items-center justify-between'>
                  <span>Subtotal</span>
                  <span>Rs.{subtotal.toFixed(2)}</span>
                </div>
                <div className='flex items-center justify-between'>
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className='flex items-center justify-between border-t border-gray-300 pt-3 text-base font-semibold text-gray-800'>
                  <span>Total</span>
                  <span>Rs.{subtotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className='mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700'
              >
                Proceed to checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Cart
