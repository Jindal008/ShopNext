import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const Login = () => {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')

    if (!formData.email || !formData.password) {
      setError('Please fill in both email and password.')
      return
    }

    const email = formData.email;
    const password = formData.password;

    try{
        const res = await fetch('/api/auth/login', 
            {
                method : 'POST',
                headers : {'Content-Type' : 'application/json'},
                body : JSON.stringify ({email , password})
            }           
        );
        const data = await res.json(); 
        console.log(data);
        if(res.ok){
            login(data);
            navigate('/');
        }else{
            setError(data.message);
        }

    }catch(error){
        console.log(error);
    }    
  }

  return (
    <div className='flex min-h-[79vh] items-center justify-center bg-gray-50 px-4 py-10 sm:px-6 lg:px-8'>
      <div className='w-full max-w-md rounded-3xl border border-blue-100 bg-white p-8 shadow-xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold text-gray-800'>Welcome back</h1>
          <p className='mt-2 text-sm text-gray-600'>Sign in to continue shopping with ShopNext.</p>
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

          {error && <p className='text-sm text-red-500'>{error}</p>}

          <button
            type='submit'
            className='w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700'
          >
            Login
          </button>
        </form>

        <p className='mt-6 text-center text-sm text-gray-600'>
          Don’t have an account?{' '}
          <Link to='/register' className='font-semibold text-blue-600 hover:text-blue-700'>
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login


