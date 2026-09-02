'use client'

import { useState, useEffect, useContext } from 'react'
import api from '../services/api'
import { AuthContext } from '../context/AuthContext'
import StoryViewers from './StoryViewers'
import './Stories.css'

const StoryViewer = ({ story_group, on_close, on_next, on_prev, can_next, can_prev, on_story_viewed }) => {
  const { user } = useContext(AuthContext)
  const [current_story_index, setCurrentStoryIndex] = useState(0)
  const [show_viewers, setShowViewers] = useState(false)
  const [viewer_list, setViewerList] = useState([])
  const [loading_viewers, setLoadingViewers] = useState(false)
  const [progress, setProgress] = useState(0)
  const [story_time, setStoryTime] = useState('')

  const current_story = story_group.stories[current_story_index]
  const is_creator = Boolean(user?.id) && String(current_story.creator.id) === String(user.id)

  useEffect(() => {
    markStoryAsViewed()
  }, [current_story])

  useEffect(() => {
    const updateStoryTime = () => {
      setStoryTime(getTimeAgo(current_story.created_at))
    }

    updateStoryTime()
    const timer = setInterval(updateStoryTime, 60000)

    return () => clearInterval(timer)
  }, [current_story.created_at])

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          handleNextStory()
          return 0
        }
        return prev + 2
      })
    }, 50)

    return () => clearInterval(timer)
  }, [current_story_index])

  const markStoryAsViewed = async () => {
    try {
      await api.post(`/stories/${current_story.id}/view_story/`)
      if (on_story_viewed && !is_creator) {
        on_story_viewed()
      }
    } catch (err) {
      console.error('Failed to mark story as viewed:', err)
    }
  }

  const handleNextStory = () => {
    if (current_story_index < story_group.stories.length - 1) {
      setCurrentStoryIndex(current_story_index + 1)
      setProgress(0)
    } else {
      if (can_next) {
        on_next()
        setCurrentStoryIndex(0)
        setProgress(0)
      } else {
        on_close()
      }
    }
  }

  const handlePrevStory = () => {
    if (current_story_index > 0) {
      setCurrentStoryIndex(current_story_index - 1)
      setProgress(0)
    } else {
      if (can_prev) {
        on_prev()
        setCurrentStoryIndex(story_group.stories[story_group.stories.length - 1] ? story_group.stories.length - 1 : 0)
        setProgress(0)
      }
    }
  }

  const fetchViewers = async () => {
    if (!is_creator) return

    try {
      setLoadingViewers(true)
      const response = await api.get(`/stories/${current_story.id}/viewers/`)
      setViewerList(response.data)
    } catch (err) {
      console.error('Failed to load viewers:', err)
    } finally {
      setLoadingViewers(false)
    }
  }

  const handleViewersClick = () => {
    if (is_creator) {
      if (show_viewers && viewer_list.length === 0) {
        fetchViewers()
      } else if (!show_viewers) {
        fetchViewers()
      }
      setShowViewers(!show_viewers)
    }
  }

  if (show_viewers && is_creator) {
    return (
      <StoryViewers
        story={current_story}
        viewers={viewer_list}
        loading={loading_viewers}
        on_close={() => setShowViewers(false)}
      />
    )
  }

  return (
    <div className="story-viewer">
      <div className="story-viewer-header">
        <div className="story-progress-bars">
          {story_group.stories.map((_, index) => (
            <div
              key={index}
              className="story-progress-bar"
              style={{
                width: index < current_story_index ? '100%' : index === current_story_index ? `${progress}%` : '0%'
              }}
            />
          ))}
        </div>

        <div className="story-header-content">
          <img 
            src={story_group.creator.avatar || 'https://via.placeholder.com/40'} 
            alt={story_group.creator.username}
            className="story-creator-avatar"
          />
          <div className="story-creator-info">
            <div className="story-creator-username">{story_group.creator.username}</div>
            <div className="story-time">{story_time}</div>
          </div>

          <div className="story-header-actions">
            {is_creator && (
              <button
                className="viewer-count-btn"
                onClick={handleViewersClick}
                title="View viewers"
              >
                👁 {current_story.viewer_count}
              </button>
            )}
            <button className="story-close-btn" onClick={on_close}>✕</button>
          </div>
        </div>
      </div>

      <div className="story-image-container">
        <img src={current_story.image} alt="Story" />
        
        {current_story.caption && (
          <div className="story-caption">{current_story.caption}</div>
        )}
      </div>

      <div className="story-controls">
        <button
          className="story-nav-btn story-prev-btn"
          onClick={handlePrevStory}
          disabled={current_story_index === 0 && !can_prev}
        >
          ← Prev
        </button>

        <div className="story-counter">
          {current_story_index + 1} / {story_group.stories.length}
        </div>

        <button
          className="story-nav-btn story-next-btn"
          onClick={handleNextStory}
          disabled={current_story_index === story_group.stories.length - 1 && !can_next}
        >
          Next →
        </button>
      </div>
    </div>
  )
}

function getTimeAgo(timestamp) {
  const now = new Date()
  const created = new Date(timestamp)
  const diff = Math.floor((now - created) / 1000)

  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default StoryViewer
