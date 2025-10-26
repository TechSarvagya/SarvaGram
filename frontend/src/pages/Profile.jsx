import { useState, useEffect, useContext } from 'react'
import { useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import PostCard from '../components/PostCard'
import { AuthContext } from '../context/AuthContext'
import api from '../services/api'
import './Profile.css'

const Profile = () => {
  const { userId } = useParams()
  const { user: currentUser } = useContext(AuthContext)
  const [user, setUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)

  const isOwnProfile = currentUser?.id === parseInt(userId)

  useEffect(() => {
    fetchUserData()
    fetchUserPosts()
  }, [userId])

  const fetchUserData = async () => {
    try {
      const response = await api.get(`/auth/users/${userId}/`)
      setUser(response.data)
      setIsFollowing(response.data.is_following)
    } catch (error) {
      console.error('Error fetching user:', error)
    }
  }

  const fetchUserPosts = async () => {
    try {
      const response = await api.get(`/posts/?user_id=${userId}`)
      setPosts(response.data.results)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching posts:', error)
      setLoading(false)
    }
  }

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

  if (loading || !user) {
    return (
      <>
        <Navbar />
        <div className="container">
          <div className="loading">Loading profile...</div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="profile-header card">
          <div className="profile-cover">
            {user.cover_photo ? (
              <img src={user.cover_photo} alt="Cover" />
            ) : (
              <div className="profile-cover-placeholder" />
            )}
          </div>

          <div className="profile-info">
            <img
              src={user.avatar || 'https://via.placeholder.com/120'}
              alt={user.username}
              className="profile-avatar"
            />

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

              {!isOwnProfile && (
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
    </>
  )
}

export default Profile
