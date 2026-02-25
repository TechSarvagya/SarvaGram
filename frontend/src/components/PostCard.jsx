import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import './PostCard.css'

const PostCard = ({ post, onUpdate }) => {
  const [isLiked, setIsLiked] = useState(post.is_liked)
  const [total_likes, setTotalLikes] = useState(post.likes_ct)
  const [showComments, setShowComments] = useState(false)
  const [comment_content, setCommentContent] = useState('')
  const navigate = useNavigate()

  const handleLike = async () => {
    try {
      const response = await api.post(`/posts/${post.id}/like/`)
      setIsLiked(!isLiked)
      setTotalLikes(response.data.likes_ct)
    } catch (error) {
      console.error('Error liking post:', error)
    }
  }

  const handleComment = async (e) => {
    e.preventDefault()
    if (!comment_content.trim()) return

    try {
      await api.post(`/posts/${post.id}/comment/`, { content: comment_content })
      setCommentContent('')
      setShowComments(true)
      if (onUpdate) onUpdate()
    } catch (error) {
      console.error('Error commenting:', error)
    }
  }

  const formatDate = (date_string) => {
    const date = new Date(date_string)
    const now = new Date()
    const time_diff = Math.floor((now - date) / 1000)

    if (time_diff < 60) return 'Just now'
    if (time_diff < 3600) return `${Math.floor(time_diff / 60)}m ago`
    if (time_diff < 86400) return `${Math.floor(time_diff / 3600)}h ago`
    if (time_diff < 604800) return `${Math.floor(time_diff / 86400)}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="post-card">
      <div className="post-header">
        <img
          src={post.author.avatar || 'https://via.placeholder.com/50'}
          alt={post.author.username}
          className="post-avatar"
          onClick={() => navigate(`/profile/${post.author.id}`)}
        />
        <div className="post-author-info">
          <span 
            className="post-username"
            onClick={() => navigate(`/profile/${post.author.id}`)}
          >
            {post.author.username}
          </span>
          <span className="post-time">{formatDate(post.created_at)}</span>
        </div>
      </div>

      {post.content && <p className="post-content">{post.content}</p>}

      {post.image && (
        <img src={post.image} alt="Post" className="post-image" />
      )}

      <div className="post-actions">
        <button 
          className={`action-btn ${isLiked ? 'liked' : ''}`}
          onClick={handleLike}
        >
          {isLiked ? '❤️' : '🤍'} {total_likes}
        </button>

        <button 
          className="action-btn"
          onClick={() => setShowComments(!showComments)}
        >
          💬 {post.comments_ct}
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          {post.comments?.map((comment) => (
            <div key={comment.id} className="comment">
              <strong>{comment.author.username}</strong>
              <p>{comment.content}</p>
            </div>
          ))}

          <form onSubmit={handleComment} className="comment-form">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment..."
              className="input"
            />
            <button type="submit" className="btn btn-primary">
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default PostCard
