import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const Register = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all fields.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try{

        const name = formData.name;
        const email = formData.email;
        const password = formData.password;

        const res = await fetch('/api/auth/register', {
            method : 'POST',
            headers : {'Content-Type' : 'application/json'},
            body : JSON.stringify({name , email , password})
        });

        const data = await res.json();
        if(res.ok){
            navigate('/verify-otp', { state: { email } });
        }else{
            setError(data.message || 'Registration failed.');
        }
    }catch(error){
        console.log(error);
    }    
  }

  return (
    <div className='flex min-h-[79vh] items-center justify-center bg-gray-50 px-4 py-10 sm:px-6 lg:px-8'>
      <div className='w-full max-w-md rounded-3xl border border-blue-100 bg-white p-8 shadow-xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold text-gray-800'>Create account</h1>
          <p className='mt-2 text-sm text-gray-600'>Join ShopNext and enjoy a faster checkout experience.</p>
        </div>

        <form onSubmit={handleSubmit} className='mt-8 space-y-5'>
          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Full name</label>
            <input
              type='text'
              name='name'
              value={formData.name}
              onChange={handleChange}
              className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              placeholder='John Doe'
            />
          </div>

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
            <label className='mb-1 block text-sm font-medium text-gray-700'>Password</label>
            <input
              type='password'
              name='password'
              value={formData.password}
              onChange={handleChange}
              className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              placeholder='••••••••'
            />
          </div>

          <div>
            <label className='mb-1 block text-sm font-medium text-gray-700'>Confirm password</label>
            <input
              type='password'
              name='confirmPassword'
              value={formData.confirmPassword}
              onChange={handleChange}
              className='w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
              placeholder='••••••••'
            />
          </div>

          {error && <p className='text-sm text-red-500'>{error}</p>}

          <button
            type='submit'
            className='w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700'
          >
            Register
          </button>
        </form>

        <p className='mt-6 text-center text-sm text-gray-600'>
          Already have an account?{' '}
          <Link to='/login' className='font-semibold text-blue-600 hover:text-blue-700'>
            Login here
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
