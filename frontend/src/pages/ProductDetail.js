import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { addToCart } from '../redux/cratslice'

const ProductDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProduct = async () => {
      try {       
        const res = await fetch(`/api/products/${id}`)
        if (!res.ok) throw new Error('Failed to fetch product')

        const data = await res.json()
        setProduct(data)
      } catch (err) {
        setError('Unable to load product details right now.')
      } finally {
        setLoading(false)
      }
    }

    if (id) fetchProduct()
  }, [id])

  const handleAddToCart = () => {
    if (product) {
      dispatch(addToCart(product))
      navigate('/cart')
    }
  }

  if (loading) {
    return (
      <div className='flex min-h-[79vh] items-center justify-center bg-gray-50 px-4 py-10'>
        <div className='rounded-2xl border border-blue-100 bg-white px-6 py-5 text-gray-600 shadow-sm'>
          Loading product details...
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className='flex min-h-[79vh] items-center justify-center bg-gray-50 px-4 py-10'>
        <div className='rounded-2xl border border-red-200 bg-white px-6 py-8 text-center shadow-sm'>
          <h2 className='text-xl font-semibold text-gray-800'>Product not found</h2>
          <p className='mt-2 text-sm text-gray-600'>The product you are looking for is unavailable.</p>
        </div>
      </div>
    )
  }

  const imageUrl =
    product.imageUrl ||
    product.image ||
    product.images?.[0] ||
    'https://via.placeholder.com/800x800?text=No+Image'

  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-7xl rounded-3xl border border-blue-100 bg-white p-6 shadow-xl sm:p-8 lg:p-10'>
        <div className='grid gap-8 lg:grid-cols-[1.1fr_0.9fr]'>
          <div className='rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-4 shadow-sm'>
            <img
              src={imageUrl}
              alt={product.name || 'Product image'}
              className='h-[420px] w-full rounded-2xl object-cover sm:h-[500px]'
            />
          </div>

          <div className='flex flex-col justify-between'>
            <div>
              <span className='inline-flex rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700'>Featured Product</span>
              <h1 className='mt-4 text-3xl font-bold text-gray-800'>{product.name}</h1>
              <p className='mt-4 text-sm leading-7 text-gray-600 sm:text-base'>
                {product.description || 'A premium-quality product designed for comfort, style, and everyday use.'}
              </p>

              <div className='mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-4'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-medium text-gray-500'>Price</span>
                  <span className='text-2xl font-bold text-red-600'>Rs.{product.price}</span>
                </div>
                <div className='mt-3 flex items-center justify-between'>
                  <span className='text-sm font-medium text-gray-500'>Category</span>
                  <span className='text-sm font-semibold text-gray-700'>{product.category || 'General'}</span>
                </div>
                <div className='mt-3 flex items-center justify-between'>
                  <span className='text-sm font-medium text-gray-500'>Availability</span>
                  {product.stock > 0 ? ( <span className='text-sm font-semibold text-green-600'>In stock</span>) : (
                    <span className='text-sm font-semibold text-red-600'>Out Of stock</span>
                  )
                    }
                </div>
              </div>
            </div>


            {product.stock > 0 && 
            <button
              onClick={handleAddToCart}
              className='mt-8 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700'
            >
              Add to Cart
            </button>
            }       
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
