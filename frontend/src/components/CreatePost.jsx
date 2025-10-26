import { useState } from 'react'
import api from '../services/api'
import './CreatePost.css'

const CreatePost = ({ onPostCreated }) => {
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim() && !image) return

    setLoading(true)
    const formData = new FormData()
    formData.append('content', content)
    if (image) formData.append('image', image)

    try {
      const response = await api.post('/posts/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setContent('')
      setImage(null)
      setPreview(null)
      if (onPostCreated) onPostCreated(response.data)
    } catch (error) {
      console.error('Error creating post:', error)
      alert('Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  const removeImage = () => {
    setImage(null)
    setPreview(null)
  }

  return (
    <div className="create-post card">
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          className="create-post-textarea"
          rows="3"
        />

        {preview && (
          <div className="image-preview">
            <img src={preview} alt="Preview" />
            <button 
              type="button" 
              onClick={removeImage}
              className="remove-image-btn"
            >
              ✕
            </button>
          </div>
        )}

        <div className="create-post-actions">
          <label className="image-upload-btn">
            📷 Photo
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
          </label>

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading || (!content.trim() && !image)}
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePost
