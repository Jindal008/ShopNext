import React, { useContext, useState } from 'react'
import { Navigate, Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const AddProduct = () => {
    const { user } = useContext(AuthContext)
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
    })
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Redirect if not logged in, or not an admin
    if (!user) {
        return <Navigate to='/login' replace />
    }

    if (user.role !== 'admin') {
        return <Navigate to='/' replace />
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setImageFile(file)
            // Generate a local preview URL
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        const { name, description, price, category, stock } = formData

        if (!name || !description || !price || !category || !stock) {
            setError('Please fill in all text fields.')
            return
        }

        if (!imageFile) {
            setError('Please select a product image.')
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
            submitData.append('image', imageFile)

            const res = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: submitData,
            })

            const data = await res.json()

            if (res.ok) {
                setSuccess('Product added successfully!')
                // Reset form
                setFormData({
                    name: '',
                    description: '',
                    price: '',
                    category: '',
                    stock: '',
                })
                setImageFile(null)
                setImagePreview(null)
                // Redirect back to Admin Dashboard after a short delay
                setTimeout(() => {
                    navigate('/admin')
                }, 1500)
            } else {
                setError(data.message || 'Failed to create product.')
            }
        } catch (err) {
            setError('An error occurred. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
            <div className='mx-auto max-w-3xl space-y-6'>
                {/* Header and Back Link */}
                <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                    <div>
                        <h1 className='text-3xl font-extrabold text-gray-800 tracking-tight'>Add New Product</h1>
                        <p className='text-sm text-gray-500 mt-1'>Create a new retail item for the storefront.</p>
                    </div>
                    <Link
                        to='/admin'
                        className='inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 hover:text-gray-900'
                    >
                        <svg className='h-4 w-4' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M10 19l-7-7m0 0l7-7m-7 7h18' />
                        </svg>
                        Back to Dashboard
                    </Link>
                </div>

                {/* Status Notifications */}
                {success && (
                    <div className='rounded-2xl border border-green-100 bg-green-50 px-5 py-4 text-green-800 shadow-sm transition duration-300'>
                        <div className='flex gap-3'>
                            <svg className='h-5 w-5 text-green-600' fill='currentColor' viewBox='0 0 20 20'>
                                <path fillRule='evenodd' d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z' clipRule='evenodd' />
                            </svg>
                            <p className='text-sm font-semibold'>{success}</p>
                        </div>
                    </div>
                )}
                {error && (
                    <div className='rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-red-800 shadow-sm transition duration-300'>
                        <div className='flex gap-3'>
                            <svg className='h-5 w-5 text-red-600' fill='currentColor' viewBox='0 0 20 20'>
                                <path fillRule='evenodd' d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z' clipRule='evenodd' />
                            </svg>
                            <p className='text-sm font-semibold'>{error}</p>
                        </div>
                    </div>
                )}

                {/* Product Form Card */}
                <form onSubmit={handleSubmit} className='rounded-3xl border border-gray-100 bg-white p-6 shadow-md sm:p-8 space-y-6'>
                    <div className='grid gap-6 md:grid-cols-2'>
                        {/* Left Column: Text Inputs */}
                        <div className='space-y-4'>
                            <div>
                                <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5'>Product Name</label>
                                <input
                                    type='text'
                                    name='name'
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder='e.g., Wireless Noise-Cancelling Headphones'
                                    className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                                />
                            </div>

                            <div className='grid gap-4 grid-cols-2'>
                                <div>
                                    <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5'>Price (Rs.)</label>
                                    <input
                                        type='number'
                                        name='price'
                                        value={formData.price}
                                        onChange={handleChange}
                                        placeholder='2999'
                                        className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                                    />
                                </div>
                                <div>
                                    <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5'>Stock Qty</label>
                                    <input
                                        type='number'
                                        name='stock'
                                        value={formData.stock}
                                        onChange={handleChange}
                                        placeholder='50'
                                        className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                                    />
                                </div>
                            </div>

                            <div>
                                <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5'>Category</label>
                                <input
                                    type='text'
                                    name='category'
                                    value={formData.category}
                                    onChange={handleChange}
                                    placeholder='e.g., Electronics, Audio, Wearables'
                                    className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm'
                                />
                            </div>

                            <div>
                                <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5'>Description</label>
                                <textarea
                                    name='description'
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows='4'
                                    placeholder='Write a detailed description highlighting specifications, highlights, and warranty details...'
                                    className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm resize-none'
                                />
                            </div>
                        </div>

                        {/* Right Column: Image Upload Area */}
                        <div className='flex flex-col'>
                            <label className='block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5'>Product Image</label>

                            <div className='flex-1 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-3xl p-6 transition bg-gray-50/50 hover:bg-white text-center group relative overflow-hidden min-h-[250px]'>
                                {imagePreview ? (
                                    <div className='absolute inset-0 h-full w-full p-2 bg-white flex flex-col items-center justify-center'>
                                        <img
                                            src={imagePreview}
                                            alt='Preview'
                                            className='h-full w-full object-contain rounded-2xl'
                                        />
                                        <button
                                            type='button'
                                            onClick={() => {
                                                setImageFile(null)
                                                setImagePreview(null)
                                            }}
                                            className='absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-red-500/90 text-white hover:bg-red-600 transition shadow-md'
                                        >
                                            &times;
                                        </button>
                                    </div>
                                ) : (
                                    <div className='space-y-3 pointer-events-none'>
                                        <div className='mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600 group-hover:scale-110 transition duration-200'>
                                            <svg className='h-6 w-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' />
                                            </svg>
                                        </div>
                                        <div className='space-y-1'>
                                            <p className='text-sm font-semibold text-gray-700'>Click to upload product image</p>
                                            <p className='text-xs text-gray-400'>Supports PNG, JPG, or JPEG up to 5MB</p>
                                        </div>
                                    </div>
                                )}
                                <input
                                    type='file'
                                    accept='image/*'
                                    onChange={handleFileChange}
                                    className='absolute inset-0 w-full h-full opacity-0 cursor-pointer'
                                />
                            </div>
                        </div>
                    </div>

                    <div className='border-t border-gray-100 pt-6 flex items-center justify-end gap-3'>
                        <Link
                            to='/admin'
                            className='rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50'
                        >
                            Cancel
                        </Link>
                        <button
                            type='submit'
                            disabled={loading}
                            className='rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-6 py-3 text-sm font-semibold text-white shadow-md transition duration-150 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed'
                        >
                            {loading ? (
                                <>
                                    <svg className='animate-spin h-5 w-5 text-white' fill='none' viewBox='0 0 24 24'>
                                        <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
                                        <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'></path>
                                    </svg>
                                    Uploading...
                                </>
                            ) : (
                                'Add Product'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddProduct
