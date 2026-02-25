import { useContext } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'
import './Navbar.css'

const Navbar = () => {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate('/')}>
        SarvaGram
      </div>

      <div className="navbar-actions">
        <button 
          className={`nav-btn ${location.pathname === '/' ? 'active' : ''}`}
          onClick={() => navigate('/')}
          title="Home"
        >
          <span>🏠</span>
          <span>Home</span>
        </button>

        <button 
          className={`nav-btn ${location.pathname === '/stories' ? 'active' : ''}`}
          onClick={() => navigate('/stories')}
          title="Stories"
        >
          <span>📖</span>
          <span>Stories</span>
        </button>

        <button 
          className={`nav-btn ${location.pathname === '/search' ? 'active' : ''}`}
          onClick={() => navigate('/search')}
          title="Search Users"
        >
          <span>🔍</span>
          <span>Search</span>
        </button>

        <button 
          className={`nav-btn ${location.pathname.includes('/profile') ? 'active' : ''}`}
          onClick={() => navigate(`/profile/${user?.id}`)}
          title="My Profile"
        >
          <span>👤</span>
          <span>Profile</span>
        </button>

        <button 
          className="logout-btn"
          onClick={logout}
          title="Logout"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </nav>
  )
}

export default Navbar
