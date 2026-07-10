import React, { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const ProductCards = ({ Product, onUpdate, onDelete }) => {
  const { user } = useContext(AuthContext)
  const isAdmin = user && user.role === 'admin'

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: Product?.name || '',
    description: Product?.description || '',
    price: Product?.price || '',
    category: Product?.category || '',
    stock: Product?.stock || '',
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const imageUrl =
    Product?.imageUrl ||
    Product?.image ||
    Product?.images?.[0] ||
    'https://via.placeholder.com/300x300?text=No+Image';

  const productId = Product?._id || Product?.id;

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${Product?.name}"?`)) return

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (res.ok) {
        if (onDelete) onDelete(productId)
      } else {
        alert(data.message || 'Failed to delete product')
      }
    } catch (err) {
      console.error(err)
      alert('An error occurred while deleting the product')
    }
  }

  const handleUpdateSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const { name, description, price, category, stock } = formData
    if (!name || !description || !price || !category || !stock) {
      setError('Please fill in all text fields.')
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const submitData = new FormData()
      submitData.append('name', name)
      submitData.append('description', description)
      submitData.append('price', price)
      submitData.append('category', category)
      submitData.append('stock', stock)
      if (imageFile) {
        submitData.append('image', imageFile)
      }

      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: submitData,
      })

      const data = await res.json()
      if (res.ok) {
        setSuccess('Product updated successfully!')
        if (onUpdate) onUpdate(data)
        setTimeout(() => {
          setIsEditing(false)
          setSuccess('')
          setImageFile(null)
          setImagePreview(null)
        }, 1000)
      } else {
        setError(data.message || 'Failed to update product.')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex h-full w-[calc(25%-0.5rem)] min-w-[250px] max-w-[290px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md transition duration-300 hover:shadow-lg'>
      <div className='p-2'>
        <img
          src={imageUrl}
          alt={Product?.name || 'Product image'}
          className='h-52 w-full rounded-lg object-cover'
        />
      </div>
      <div className='flex flex-1 flex-col justify-between px-4 pb-4'>
        <div>
          <h3 className='line-clamp-2 min-h-[3.5rem] text-lg font-semibold text-gray-800'>
            {Product?.name}
          </h3>
          <p className='mt-2 font-bold text-red-600'>Rs.{Product?.price}</p>
          {isAdmin && (
            <p className='mt-1 text-xs text-gray-500'>Stock: {Product?.stock || 0} units</p>
          )}
        </div>
        
        <div className='mt-4 flex flex-col gap-2'>
          <Link
            to={`/products/${productId}`}
            className='inline-block rounded bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white transition hover:bg-blue-700'
          >
            View Details
          </Link>
          {isAdmin && (
            <div className='grid grid-cols-2 gap-2'>
              <button
                onClick={() => setIsEditing(true)}
                className='rounded border border-blue-600 bg-white px-3 py-1.5 text-center text-xs font-semibold text-blue-600 transition hover:bg-blue-50'
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className='rounded bg-red-600 px-3 py-1.5 text-center text-xs font-semibold text-white transition hover:bg-red-700'
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-sm transition-all duration-300'>
          <div 
            className='relative w-full max-w-2xl rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl transition-all duration-300 max-h-[90vh] overflow-y-auto'
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button 
              onClick={() => setIsEditing(false)}
              className='absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition'
            >
              &times;
            </button>

            <div className='border-b border-gray-100 pb-4 mb-6'>
              <h3 className='text-xl font-bold text-gray-800'>Edit Product Details</h3>
              <p className='text-xs text-gray-400 mt-1 font-mono'>Product ID: {productId}</p>
            </div>

            {/* Status Notifications */}
            {success && (
              <div className='mb-4 rounded-xl bg-green-50 border border-green-100 p-3 text-sm text-green-800 font-semibold'>
                {success}
              </div>
            )}
            {error && (
              <div className='mb-4 rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-800 font-semibold'>
                {error}
              </div>
            )}

            <form onSubmit={handleUpdateSubmit} className='space-y-4'>
              <div className='grid gap-4 md:grid-cols-2'>
                {/* Left side inputs */}
                <div className='space-y-4'>
                  <div>
                    <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1'>Product Name</label>
                    <input
                      type='text'
                      name='name'
                      value={formData.name}
                      onChange={handleInputChange}
                      className='w-full rounded-xl border border-gray-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                    />
                  </div>

                  <div className='grid gap-3 grid-cols-2'>
                    <div>
                      <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1'>Price (Rs.)</label>
                      <input
                        type='number'
                        name='price'
                        value={formData.price}
                        onChange={handleInputChange}
                        className='w-full rounded-xl border border-gray-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                      />
                    </div>
                    <div>
                      <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1'>Stock</label>
                      <input
                        type='number'
                        name='stock'
                        value={formData.stock}
                        onChange={handleInputChange}
                        className='w-full rounded-xl border border-gray-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1'>Category</label>
                    <input
                      type='text'
                      name='category'
                      value={formData.category}
                      onChange={handleInputChange}
                      className='w-full rounded-xl border border-gray-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                    />
                  </div>
                </div>

                {/* Right side Image Upload Area */}
                <div className='flex flex-col'>
                  <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1'>Product Image</label>
                  <div className='flex-1 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl p-4 transition bg-gray-50/50 hover:bg-white text-center relative overflow-hidden min-h-[180px]'>
                    <img
                      src={imagePreview || imageUrl}
                      alt='Product Preview'
                      className='absolute inset-0 h-full w-full object-contain p-2 rounded-2xl bg-white'
                    />
                    <div className='absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition duration-200 flex flex-col items-center justify-center text-white p-2'>
                      <p className='text-xs font-bold'>Click to change image file</p>
                      <p className='text-[10px] opacity-80 mt-1'>Supports PNG, JPG, or JPEG</p>
                    </div>
                    <input
                      type='file'
                      accept='image/*'
                      onChange={handleFileChange}
                      className='absolute inset-0 w-full h-full opacity-0 cursor-pointer'
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1'>Description</label>
                <textarea
                  name='description'
                  value={formData.description}
                  onChange={handleInputChange}
                  rows='3'
                  className='w-full rounded-xl border border-gray-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm resize-none'
                />
              </div>

              <div className='border-t border-gray-100 pt-4 flex items-center justify-end gap-3'>
                <button
                  type='button'
                  onClick={() => setIsEditing(false)}
                  className='rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={loading}
                  className='rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-5 py-2 text-sm font-semibold text-white shadow-md transition disabled:opacity-50 flex items-center gap-1.5'
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductCards
