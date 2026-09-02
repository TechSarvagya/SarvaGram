'use client'

import { useState, useEffect, useCallback, useContext } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '../src/components/Navbar'
import CreatePost from '../src/components/CreatePost'
import PostCard from '../src/components/PostCard'
import { AuthContext } from '../src/context/AuthContext'
import api from '../src/services/api'

const Home = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [page_number, setPageNumber] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const router = useRouter()
  const { user, loading: authLoading } = useContext(AuthContext)

  const fetchPosts = useCallback(async (page = page_number) => {
    try {
      const response = await api.get(`/posts/?page=${page}`)
      const postsData = response.data.results || response.data || []
      const postsArray = Array.isArray(postsData) ? postsData : []
      setPosts((currentPosts) => page === 1 ? postsArray : [...currentPosts, ...postsArray])
      setHasMore(!!response.data.next)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching posts:', error)
      setLoading(false)
    }
  }, [page_number])

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.replace('/login')
      return
    }
    fetchPosts(1)
  }, [authLoading, user, router, fetchPosts])

  const handlePostCreated = (new_post) => {
    setPosts([new_post, ...posts])
  }

  if (authLoading || !user) return null

  const loadMore = () => {
    const nextPage = page_number + 1
    setPageNumber(nextPage)
    fetchPosts(nextPage)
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
