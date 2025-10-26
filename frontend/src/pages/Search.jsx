import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../services/api'
import './Search.css'

const Search = () => {
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      if (query.trim()) {
        searchUsers()
      } else {
        setUsers([])
      }
    }, 500)

    return () => clearTimeout(delaySearch)
  }, [query])

  const searchUsers = async () => {
    setLoading(true)
    try {
      const response = await api.get(`/auth/users/?search=${query}`)
      setUsers(response.data.results || response.data)
    } catch (error) {
      console.error('Error searching users:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="search-container">
          <h1>Search Users</h1>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by username..."
            className="search-input"
          />

          {loading && <p className="text-muted">Searching...</p>}

          <div className="users-list">
            {users.length === 0 && query && !loading && (
              <p className="no-results">No users found</p>
            )}

            {users.map((user) => (
              <div 
                key={user.id} 
                className="user-card"
                onClick={() => navigate(`/profile/${user.id}`)}
              >
                <img
                  src={user.avatar || 'https://via.placeholder.com/60'}
                  alt={user.username}
                  className="user-avatar"
                />
                <div className="user-info">
                  <h3>{user.username}</h3>
                  {user.bio && <p className="text-muted">{user.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default Search
