import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import CreatePost from '../components/CreatePost'
import PostCard from '../components/PostCard'
import api from '../services/api'
import './Home.css'

const Home = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page_number, setPageNumber] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await api.get(`/posts/?page=${page_number}`)
      const postsData = response.data.results || response.data || []
      const postsArray = Array.isArray(postsData) ? postsData : []
      setPosts([...posts, ...postsArray])
      setHasMore(!!response.data.next)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching posts:', error)
      setLoading(false)
    }
  }

  const handlePostCreated = (new_post) => {
    setPosts([new_post, ...posts])
  }

  const loadMore = () => {
    setPageNumber(page_number + 1)
    fetchPosts()
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <CreatePost onPostCreated={handlePostCreated} />

        {loading ? (
          <div className="loading">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="no-posts">
            <p>No posts yet. Be the first to post!</p>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
            ))}

            {hasMore && (
              <button 
                onClick={loadMore} 
                className="btn btn-secondary load-more-btn"
              >
                Load More
              </button>
            )}
          </>
        )}
      </div>
    </>
  )
}

export default Home
