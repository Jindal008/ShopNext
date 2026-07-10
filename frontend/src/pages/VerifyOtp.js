import React, { useMemo, useState, useContext } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const VerifyOtp = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { login } = useContext(AuthContext)

  const initialEmail = useMemo(() => location.state?.email || '', [location.state?.email])

  const [formData, setFormData] = useState({ email: initialEmail, otp: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.email || !formData.otp) {
      setError('Please enter your email and OTP.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: formData.email, otp: formData.otp }),
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok) {
        if (data.token) {
          localStorage.setItem('token', data.token)
          login({ ...data, email: formData.email })
        }
        setSuccess(data.message || 'OTP verified successfully. Redirecting...')
        setTimeout(() => navigate('/'), 1200)
      } else {
        setError(data.message || 'The OTP is invalid or has expired.')
      }
    } catch (err) {
      setError('Unable to verify OTP right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex min-h-[79vh] items-center justify-center bg-gray-50 px-4 py-10 sm:px-6 lg:px-8'>
      <div className='w-full max-w-md rounded-3xl border border-blue-100 bg-white p-8 shadow-xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold text-gray-800'>Verify your email</h1>
          <p className='mt-2 text-sm text-gray-600'>Enter the OTP sent to your inbox to continue.</p>
        </div>

        <form onSubmit={handleSubmit} className='mt-8 space-y-5'>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Email</label>
            <input
              type='email'
              name='email'
              value={formData.email}
              onChange={handleChange}
              className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              placeholder='you@example.com'
            />
          </div>

          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>OTP</label>
            <input
              type='text'
              name='otp'
              value={formData.otp}
              onChange={handleChange}
              className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              placeholder='Enter 6-digit code'
            />
          </div>

          {error && <p className='text-sm text-red-500'>{error}</p>}
          {success && <p className='text-sm text-green-600'>{success}</p>}

          <button
            type='submit'
            disabled={loading}
            className='w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400'
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div className='mt-6 text-center text-sm text-gray-600'>
          <p>Didn’t receive the code?</p>
          <Link to='/resend-otp' state={{ email: formData.email }} className='mt-1 font-semibold text-blue-600 hover:text-blue-700'>
            Resend OTP
          </Link>
        </div>
      </div>
    </div>
  )
}

export default VerifyOtp
