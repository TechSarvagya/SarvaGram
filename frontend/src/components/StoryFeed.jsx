'use client'

import { useState, useEffect } from 'react'
import api from '../services/api'
import StoryViewer from './StoryViewer'
import './Stories.css'

const StoryFeed = () => {
  const [story_groups, setStoryGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected_story, setSelectedStory] = useState(null)
  const [current_index, setCurrentIndex] = useState(0)

  useEffect(() => {
    fetchStories()
  }, [])

  const fetchStories = async () => {
    try {
      setLoading(true)
      const response = await api.get('/stories/feed/')
      setStoryGroups(response.data)
      setError('')
    } catch (err) {
      setError('Failed to load stories')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleStoryClick = (story_group) => {
    setSelectedStory(story_group)
    setCurrentIndex(0)
  }

  const handleNextCreator = () => {
    if (current_index < story_groups.length - 1) {
      setSelectedStory(story_groups[current_index + 1])
      setCurrentIndex(current_index + 1)
    }
  }

  const handlePrevCreator = () => {
    if (current_index > 0) {
      setSelectedStory(story_groups[current_index - 1])
      setCurrentIndex(current_index - 1)
    }
  }

  const handleStoryViewed = () => {
    fetchStories()
  }

  if (selected_story) {
    return (
      <StoryViewer
        story_group={selected_story}
        on_close={() => setSelectedStory(null)}
        on_next={handleNextCreator}
        on_prev={handlePrevCreator}
        can_next={current_index < story_groups.length - 1}
        can_prev={current_index > 0}
        on_story_viewed={handleStoryViewed}
      />
    )
  }

  if (loading) {
    return <div className="stories-loading">Loading stories...</div>
  }

  if (error) {
    return <div className="stories-error">{error}</div>
  }

  if (story_groups.length === 0) {
    return (
      <div className="no-stories">
        <p>No stories from people you follow yet</p>
        <p className="no-stories-hint">Follow users to see their stories!</p>
      </div>
    )
  }

  return (
    <div className="stories-feed">
      <h2>📖 Stories</h2>
      <div className="stories-container">
        {story_groups.map((story_group, index) => (
          <div
            key={index}
            className="story-group-item"
            onClick={() => handleStoryClick(story_group)}
          >
            <div className="story-group-avatar">
              <img 
                src={story_group.creator.avatar || 'https://via.placeholder.com/80'} 
                alt={story_group.creator.username}
              />
            </div>
            <div className="story-group-name">{story_group.creator.username}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default StoryFeed
