'use client'

import { useState } from 'react'
import PhotoUploader from './PhotoUploader'
import api from '../services/api'
import './EditProfileModal.css'

const EditProfileModal = ({ user, onClose, onUpdateSuccess }) => {
  const [username, setUsername] = useState(user.username)
  const [bio, setBio] = useState(user.bio || '')
  const [location, setLocation] = useState(user.location || '')
  const [website, setWebsite] = useState(user.website || '')
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePhotoUploadSuccess = (updated_user_data) => {
    onUpdateSuccess(updated_user_data)
    setSuccess(true)
    setTimeout(() => setSuccess(false), 2000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const api_response = await api.patch('/auth/users/me/', {
        username,
        bio,
        location,
        website,
      })
      
      onUpdateSuccess(api_response.data)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 2000)
    } catch (err) {
      setError(err.response?.data?.username?.[0] || err.response?.data?.error || 'Failed to update profile')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Profile</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="edit-section">
            <h3>Profile Photos</h3>
            
            <div className="photo-edit-container">
              <div className="photo-edit-item">
                <div className="photo-preview">
                  <img 
                    src={user.avatar || 'https://via.placeholder.com/100'} 
                    alt="Profile"
                  />
                </div>
                <PhotoUploader 
                  photoType="avatar" 
                  onUploadSuccess={handlePhotoUploadSuccess}
                >
                  Change Profile Photo
                </PhotoUploader>
              </div>

              <div className="photo-edit-item">
                <div className="cover-preview">
                  {user.cover_photo ? (
                    <img src={user.cover_photo} alt="Cover" />
                  ) : (
                    <div className="cover-placeholder" />
                  )}
                </div>
                <PhotoUploader 
                  photoType="cover" 
                  onUploadSuccess={handlePhotoUploadSuccess}
                >
                  Change Cover Photo
                </PhotoUploader>
              </div>
            </div>
          </div>

          <div className="edit-section">
            <h3>Profile Information</h3>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="bio">Bio</label>
                <textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself"
                  maxLength="500"
                  rows="3"
                />
                <small>{bio.length}/500</small>
              </div>

              <div className="form-group">
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Your location"
                />
              </div>

              <div className="form-group">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://example.com"
                />
              </div>

              {error && <div className="form-error">{error}</div>}
              {success && <div className="form-success">Profile updated successfully!</div>}

              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditProfileModal
