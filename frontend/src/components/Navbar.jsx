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
          🏠
        </button>

        <button 
          className={`nav-btn ${location.pathname === '/search' ? 'active' : ''}`}
          onClick={() => navigate('/search')}
          title="Search"
        >
          🔍
        </button>

        <button 
          className={`nav-btn ${location.pathname.includes('/profile') ? 'active' : ''}`}
          onClick={() => navigate(`/profile/${user?.id}`)}
          title="Profile"
        >
          👤
        </button>

        <button 
          className="nav-btn"
          onClick={logout}
          title="Logout"
        >
          🚪
        </button>
      </div>
    </nav>
  )
}

export default Navbar
