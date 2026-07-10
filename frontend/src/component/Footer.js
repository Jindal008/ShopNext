import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="w-full bg-slate-900 text-slate-300">
      <div className="mx-auto w-full max-w-none px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-base font-semibold text-blue-300">ShopNext</h2>
            {/* <p className="mt-1 text-xs">Your trusted place for everyday essentials.</p> */}
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <Link to="/" className="transition hover:text-blue-300">Home</Link>
            <Link to="/about" className="transition hover:text-blue-300">About</Link>
            <Link to="/disclaimer" className="transition hover:text-blue-300">Disclaimer</Link>
            <Link to="/returnpolicy" className="transition hover:text-blue-300">Return Policy</Link>
          </div>
        </div>

        <div className="mt-2 border-t border-slate-700 pt-2 text-center text-xs">
          © {new Date().getFullYear()} ShopNext. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
