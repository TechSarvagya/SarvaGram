'use client'

import { useContext } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AuthContext } from '../context/AuthContext'
import './Navbar.css'

const Navbar = () => {
  const { user, logout } = useContext(AuthContext)
  const pathname = usePathname()

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-brand">
        <span className="brand-mark">SG</span>
        <span>SarvaGram</span>
      </Link>

      <div className="navbar-actions">
        <Link href="/" className={`nav-btn ${pathname === '/' ? 'active' : ''}`} title="Home">
          <span className="nav-icon">🏠</span>
          <span>Home</span>
        </Link>

        <Link href="/stories" className={`nav-btn ${pathname === '/stories' ? 'active' : ''}`} title="Stories">
          <span className="nav-icon">📖</span>
          <span>Stories</span>
        </Link>

        <Link href="/search" className={`nav-btn ${pathname === '/search' ? 'active' : ''}`} title="Search Users">
          <span className="nav-icon">🔍</span>
          <span>Search</span>
        </Link>

        <Link href={user ? `/profile/${user.id}` : '/login'} className={`nav-btn ${pathname?.startsWith('/profile') ? 'active' : ''}`} title="My Profile">
          <span className="nav-icon">👤</span>
          <span>Profile</span>
        </Link>

        <button className="logout-btn" onClick={logout} title="Logout">
          <span className="nav-icon">🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </nav>
  )
}

export default Navbar
