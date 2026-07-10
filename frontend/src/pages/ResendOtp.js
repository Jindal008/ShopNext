import React, { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const ResendOtp = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const initialEmail = useMemo(() => location.state?.email || '', [location.state?.email])
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email) {
      setError('Please enter your email.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok) {
        setSuccess(data.message || 'OTP resent successfully.')
        setTimeout(() => navigate('/verify-otp', { state: { email } }), 1000)
      } else {
        setError(data.message || 'Unable to resend OTP right now.')
      }
    } catch (err) {
      setError('Unable to resend OTP right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex min-h-[79vh] items-center justify-center bg-gray-50 px-4 py-10 sm:px-6 lg:px-8'>
      <div className='w-full max-w-md rounded-3xl border border-blue-100 bg-white p-8 shadow-xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold text-gray-800'>Resend OTP</h1>
          <p className='mt-2 text-sm text-gray-600'>Enter your email to receive a fresh verification code.</p>
        </div>

        <form onSubmit={handleSubmit} className='mt-8 space-y-5'>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Email</label>
            <input
              type='email'
              name='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              placeholder='you@example.com'
            />
          </div>

          {error && <p className='text-sm text-red-500'>{error}</p>}
          {success && <p className='text-sm text-green-600'>{success}</p>}

          <button
            type='submit'
            disabled={loading}
            className='w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400'
          >
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ResendOtp
