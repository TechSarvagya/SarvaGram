'use client'

import { useState } from 'react'
import api from '../services/api'
import './Stories.css'

const StoryUpload = ({ onStoryCreated }) => {
  const [selected_file, setSelectedFile] = useState(null)
  const [preview_url, setPreviewUrl] = useState(null)
  const [caption, setCaption] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB')
      return
    }

    if (!file.type.startsWith('image/')) {
      setError('File must be an image')
      return
    }

    setError('')
    setSelectedFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewUrl(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleUpload = async () => {
    if (!selected_file) {
      setError('Please select an image')
      return
    }

    try {
      setLoading(true)
      const formData = new FormData()
      formData.append('image', selected_file)
      if (caption) {
        formData.append('caption', caption)
      }

      const response = await api.post('/stories/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setSuccess('Story uploaded successfully!')
      setSelectedFile(null)
      setPreviewUrl(null)
      setCaption('')
      setError('')
      
      setTimeout(() => {
        setSuccess('')
        if (onStoryCreated) {
          onStoryCreated(response.data)
        }
      }, 2000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload story')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="story-upload">
      <h3>📖 Share Your Story</h3>
      
      {preview_url && (
        <div className="story-preview">
          <img src={preview_url} alt="Story preview" />
          <button
            className="remove-story-btn"
            onClick={() => {
              setPreviewUrl(null)
              setSelectedFile(null)
            }}
          >
            ✕
          </button>
        </div>
      )}

      {!preview_url && (
        <label className="file-upload-label">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={loading}
            className="file-input"
          />
          <div className="upload-placeholder">
            <span>📷 Click to select image</span>
          </div>
        </label>
      )}

      <input
        type="text"
        placeholder="Add a caption (optional)"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        className="story-caption-input"
        maxLength="500"
        disabled={loading || !preview_url}
      />

      {error && <div className="story-error">{error}</div>}
      {success && <div className="story-success">{success}</div>}

      <button
        onClick={handleUpload}
        disabled={loading || !preview_url}
        className="upload-story-btn"
      >
        {loading ? 'Uploading...' : 'Post Story'}
      </button>
    </div>
  )
}

export default StoryUpload
