'use client'

import { useState } from 'react'
import api from '../services/api'
import './CreatePost.css'

const CreatePost = ({ onPostCreated }) => {
  const [content, setContent] = useState('')
  const [image_file, setImageFile] = useState(null)
  const [preview_url, setPreviewUrl] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleImageChange = (e) => {
    const selected_file = e.target.files[0]
    if (selected_file) {
      setImageFile(selected_file)
      setPreviewUrl(URL.createObjectURL(selected_file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!content.trim() && !image_file) return

    setLoading(true)
    const formData = new FormData()
    formData.append('content', content)
    if (image_file) formData.append('image', image_file)

    try {
      const response = await api.post('/posts/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setContent('')
      setImageFile(null)
      setPreviewUrl(null)
      if (onPostCreated) onPostCreated(response.data)
    } catch (error) {
      console.error('Error creating post:', error)
      alert('Failed to create post')
    } finally {
      setLoading(false)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setPreviewUrl(null)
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

        {preview_url && (
          <div className="image-preview">
            <img src={preview_url} alt="Preview" />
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
            disabled={loading || (!content.trim() && !image_file)}
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePost
