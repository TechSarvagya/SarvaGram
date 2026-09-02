'use client'

import { useState, useEffect, useContext, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navbar from '../../../src/components/Navbar'
import PostCard from '../../../src/components/PostCard'
import EditProfileModal from '../../../src/components/EditProfileModal'
import { AuthContext } from '../../../src/context/AuthContext'
import api from '../../../src/services/api'

const Profile = () => {
  const params = useParams()
  const router = useRouter()
  const userId = params?.userId
  const { user: currentUser, loading: authLoading } = useContext(AuthContext)
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)

  const isOwnProfile = currentUser?.id === parseInt(userId)

  const fetchUserData = useCallback(async () => {
    try {
      const response = await api.get(`/auth/users/${userId}/`)
      setUser(response.data)
      setIsFollowing(response.data.is_following)
      setError(null)
    } catch (error) {
      console.error('Error fetching user:', error)
      setUser(null)
      setError('Failed to load user profile. Please try again.')
    }
  }, [userId])

  const fetchUserPosts = useCallback(async () => {
    try {
      const response = await api.get(`/posts/?user_id=${userId}`)
      const postsData = Array.isArray(response.data) ? response.data : response.data.results || []
      setPosts(postsData)
    } catch (error) {
      console.error('Error fetching posts:', error)
      setPosts([])
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (authLoading) return
    if (!currentUser) {
      router.replace('/login')
      return
    }
    fetchUserData()
    fetchUserPosts()
  }, [authLoading, currentUser, router, fetchUserData, fetchUserPosts])

  if (authLoading || !currentUser) return null

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await api.delete(`/social/unfollow/${userId}/`)
        setIsFollowing(false)
      } else {
        await api.post(`/social/follow/${userId}/`)
        setIsFollowing(true)
      }
      fetchUserData()
    } catch (error) {
      console.error('Error following/unfollowing:', error)
    }
  }

  const handleUpdateProfile = (updated_user) => {
    setUser(updated_user)
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="loading">Loading profile...</div>
        </div>
      </>
    )
  }

  if (error || !user) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="error" style={{ padding: '20px', textAlign: 'center', color: '#ff6b00' }}>
            {error || 'User not found'}
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="profile-header card">
          <div className="profile-cover-container">
            <div className="profile-cover">
              {user.cover_photo ? (
                <img src={user.cover_photo} alt="Cover" />
              ) : (
                <div className="profile-cover-placeholder" />
              )}
            </div>
          </div>

          <div className="profile-info">
            <div className="avatar-container">
              <img
                src={user.avatar || 'https://via.placeholder.com/120'}
                alt={user.username}
                className="profile-avatar"
              />
            </div>

            <div className="profile-details">
              <h1 className="profile-username">{user.username}</h1>
              {user.bio && <p className="profile-bio">{user.bio}</p>}

              <div className="profile-stats">
                <div className="stat">
                  <strong>{user.posts_count}</strong>
                  <span>Posts</span>
                </div>
                <div className="stat">
                  <strong>{user.fllwers_count}</strong>
                  <span>Followers</span>
                </div>
                <div className="stat">
                  <strong>{user.fllwing_count}</strong>
                  <span>Following</span>
                </div>
              </div>

              <div className="profile-actions">
                {isOwnProfile ? (
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="btn btn-primary"
                  >
                    Edit My Profile
                  </button>
                ) : (
                  <button
                    onClick={handleFollow}
                    className={`btn ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="profile-posts">
          <h2>Posts</h2>
          {posts.length === 0 ? (
            <p className="no-posts">No posts yet</p>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchUserPosts} />
            ))
          )}
        </div>
      </div>

      {showEditModal && (
        <EditProfileModal
          user={user}
          onClose={() => setShowEditModal(false)}
          onUpdateSuccess={handleUpdateProfile}
        />
      )}
    </>
  )
}

export default Profile
