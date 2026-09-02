'use client'

import { useState, useRef } from 'react'
import api from '../services/api'
import './PhotoUploader.css'

const PhotoUploader = ({ photoType, onUploadSuccess, children }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileSelect = async (e) => {
    const selected_file = e.target.files?.[0]
    if (!selected_file) return

    if (!selected_file.type.startsWith('image')) {
      setError('Please select an image file')
      return
    }

    if (selected_file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB')
      return
    }

    setError(null)
    setIsLoading(true)

    try {
      const formData = new FormData()
      formData.append('photo', selected_file)

      const endpoint = photoType === 'cover' 
        ? '/auth/users/me/upload-cover/' 
        : '/auth/users/me/upload-avatar/'

      const response = await api.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      onUploadSuccess(response.data)
      setError(null)
    } catch (err) {
      setError(
        err.response?.data?.error || 
        `Failed to upload ${photoType} photo`
      )
    } finally {
      setIsLoading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="photo-uploader">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        disabled={isLoading}
        className="photo-input"
      />
      
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isLoading}
        className="photo-upload-btn"
      >
        {isLoading ? 'Uploading...' : children}
      </button>

      {error && <div className="upload-error">{error}</div>}
    </div>
  )
}

export default PhotoUploader
