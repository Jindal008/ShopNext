import React, { useContext, useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

const UserInfoAdmin = () => {
  const { user } = useContext(AuthContext)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!user || user.role !== 'admin') return

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token')
        const res = await fetch('/api/auth/users', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const data = await res.json()
        if (res.ok) {
          setUsers(data)
        } else {
          setError(data.message || 'Failed to fetch users')
        }
      } catch (err) {
        setError('Error fetching users from database')
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [user])

  // Redirect if not logged in or not admin
  if (!user) {
    return <Navigate to='/login' replace />
  }

  if (user.role !== 'admin') {
    return <Navigate to='/' replace />
  }

  const handleRoleChange = async (userId, newRole) => {
    try {
      setError('')
      setSuccess('')
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/auth/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      })
      const data = await res.json()
      if (res.ok) {
        setUsers(users.map((u) => (u._id === userId ? { ...u, role: newRole } : u)))
        setSuccess(`User role updated to ${newRole} successfully!`)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Failed to update user role')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    }
  }

  const handleVerificationChange = async (userId, currentStatus) => {
    try {
      setError('')
      setSuccess('')
      const token = localStorage.getItem('token')
      const newStatus = !currentStatus
      const res = await fetch(`/api/auth/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ verified: newStatus }),
      })
      const data = await res.json()
      if (res.ok) {
        setUsers(users.map((u) => (u._id === userId ? { ...u, verified: newStatus } : u)))
        setSuccess(`User verification status updated successfully!`)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Failed to update verification status')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    }
  }

  const handleDeleteUser = async (userId, userName) => {
    if (String(userId) === String(user.user_id || user._id)) {
      alert('You cannot delete your own admin account.')
      return
    }

    if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) return

    try {
      setError('')
      setSuccess('')
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/auth/users/${userId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (res.ok) {
        setUsers(users.filter((u) => u._id !== userId))
        setSuccess(`User "${userName}" has been deleted successfully.`)
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Failed to delete user')
      }
    } catch (err) {
      setError('An error occurred while deleting the user')
    }
  }

  return (
    <div className='min-h-[79vh] bg-gray-50 px-4 py-8 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-6xl space-y-6'>
        {/* Header Block */}
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
          <div>
            <h1 className='text-3xl font-extrabold text-gray-800 tracking-tight'>User Accounts Manager</h1>
            <p className='text-sm text-gray-500 mt-1'>Manage customer accounts, configure authorization roles, and toggle verification states.</p>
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

        {/* Notifications */}
        {success && (
          <div className='rounded-2xl border border-green-100 bg-green-50 px-4 py-3.5 text-green-800 shadow-sm transition duration-300'>
            <p className='text-sm font-semibold'>{success}</p>
          </div>
        )}
        {error && (
          <div className='rounded-2xl border border-red-100 bg-red-50 px-4 py-3.5 text-red-800 shadow-sm transition duration-300'>
            <p className='text-sm font-semibold'>{error}</p>
          </div>
        )}

        {/* Users Table Container */}
        <div className='rounded-3xl border border-gray-100 bg-white p-6 shadow-md sm:p-8'>
          {loading ? (
            <div className='space-y-4 py-8'>
              {[1, 2, 3].map((i) => (
                <div key={i} className='animate-pulse flex gap-4 border border-gray-100 rounded-2xl p-6'>
                  <div className='h-10 w-10 rounded-full bg-gray-200'></div>
                  <div className='flex-1 space-y-2'>
                    <div className='h-4 w-1/4 rounded bg-gray-200'></div>
                    <div className='h-4 w-1/2 rounded bg-gray-200'></div>
                  </div>
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className='py-16 text-center text-gray-500'>
              <p className='text-lg font-semibold'>No users found in the database.</p>
            </div>
          ) : (
            <div className='overflow-x-auto rounded-2xl border border-gray-100'>
              <table className='w-full border-collapse text-left text-sm text-gray-600'>
                <thead className='bg-gray-50 border-b border-gray-100 text-xs font-bold uppercase tracking-wider text-gray-400'>
                  <tr>
                    <th className='px-6 py-4'>User Details</th>
                    <th className='px-6 py-4'>Email Address</th>
                    <th className='px-6 py-4'>Account Role</th>
                    <th className='px-6 py-4'>Verification Status</th>
                    <th className='px-6 py-4 text-center'>Actions</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-100 bg-white'>
                  {users.map((u) => {
                    const initials = u.name ? u.name.charAt(0).toUpperCase() : 'U'
                    const isSelf = String(u._id) === String(user.user_id || user._id)
                    return (
                      <tr key={u._id} className='transition hover:bg-gray-50/40'>
                        {/* User Details */}
                        <td className='px-6 py-4 whitespace-nowrap align-middle'>
                          <div className='flex items-center gap-3'>
                            <div className='flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-sm font-bold text-white shadow-sm'>
                              {initials}
                            </div>
                            <div>
                              <div className='font-bold text-gray-800 flex items-center gap-1.5'>
                                {u.name || 'User'}
                                {isSelf && (
                                  <span className='rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-700 uppercase'>
                                    You
                                  </span>
                                )}
                              </div>
                              <div className='text-[10px] text-gray-400 font-mono mt-0.5'>{u._id}</div>
                            </div>
                          </div>
                        </td>

                        {/* Email Address */}
                        <td className='px-6 py-4 whitespace-nowrap align-middle font-medium text-gray-700'>
                          {u.email}
                        </td>

                        {/* Account Role */}
                        <td className='px-6 py-4 whitespace-nowrap align-middle'>
                          <select
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className='rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold focus:border-blue-500 focus:outline-none disabled:bg-gray-50 disabled:cursor-not-allowed text-gray-700'
                          >
                            <option value='user'>Customer</option>
                            <option value='admin'>Administrator</option>
                          </select>
                        </td>

                        {/* Verification Status */}
                        <td className='px-6 py-4 whitespace-nowrap align-middle'>
                          <button
                            onClick={() => handleVerificationChange(u._id, u.verified)}
                            disabled={isSelf}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition border ${
                              u.verified
                                ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                : 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100'
                            } disabled:opacity-85 disabled:cursor-not-allowed`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${u.verified ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                            {u.verified ? 'Verified' : 'Pending'}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className='px-6 py-4 whitespace-nowrap align-middle text-center'>
                          <button
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            disabled={isSelf}
                            className='rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 transition disabled:opacity-40 disabled:cursor-not-allowed'
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserInfoAdmin
