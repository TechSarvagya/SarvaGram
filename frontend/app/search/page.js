'use client'

import { useState, useEffect, useContext } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../../src/components/Navbar'
import { AuthContext } from '../../src/context/AuthContext'
import api from '../../src/services/api'

const Search = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { user, loading: authLoading } = useContext(AuthContext)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.replace('/login')
      return
    }
  }, [authLoading, user, router])

  if (authLoading || !user) return null

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    try {
      const response = await api.get(`/auth/users/search/?query=${searchQuery}`)
      setResults(Array.isArray(response.data) ? response.data : response.data.results || [])
    } catch (error) {
      console.error('Error searching users:', error)
      setResults([])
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
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username..."
              className="search-input"
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          {loading && <p className="text-muted">Searching...</p>}

          <div className="users-list">
            {results.length === 0 && !loading && searchQuery && (
              <p className="no-results">No users found</p>
            )}
            {results.map((result_user) => (
              <div
                key={result_user.id}
                className="user-card"
                onClick={() => router.push(`/profile/${result_user.id}`)}
              >
                <img
                  src={result_user.avatar || 'https://via.placeholder.com/60'}
                  alt={result_user.username}
                  className="user-avatar"
                />
                <div className="user-info">
                  <h3>{result_user.username}</h3>
                  {result_user.bio && <p>{result_user.bio}</p>}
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
