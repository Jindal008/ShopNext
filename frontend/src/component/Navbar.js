import React, { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import { useSelector } from 'react-redux';

const Navbar = () => {

  const {user , logout} = useContext(AuthContext);
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart?.items || []);
 
  const handleLogout = () => {
    logout();
    navigate("/login");
  }

  return (
    <nav className="w-full border-b border-blue-100 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-xl font-semibold tracking-wide text-white">
          ShopNext
        </Link>

        <ul className="flex items-center gap-5 text-sm font-medium text-blue-50">
          <li><Link to="/" className="transition hover:text-white">Shop</Link></li>
          <li><Link to="/cart" className="transition hover:text-white">Cart ({cartItems.length})</Link></li>
          {user ? (
            <>
              <li><Link to="/profile" className="transition hover:text-white">Profile</Link></li>
              {user.role === "admin" && (
                <li><Link to="/admin" className="transition hover:text-white">Admin</Link></li>
              )}
              <li><button onClick={handleLogout} className="">Logout</button></li>
            </>
          ) : (
            <li><Link className="transition hover:text-white" to="/login">Login</Link></li>
          )}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar;
