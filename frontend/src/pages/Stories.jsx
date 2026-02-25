import { useState } from 'react'
import Navbar from '../components/Navbar'
import StoryUpload from '../components/StoryUpload'
import StoryFeed from '../components/StoryFeed'
import './Stories.css'

const Stories = () => {
  const [refresh_feed, setRefreshFeed] = useState(false)

  const handleStoryCreated = () => {
    setRefreshFeed(!refresh_feed)
  }

  return (
    <>
      <Navbar />
      <div className="stories-page">
        <div className="stories-page-container">
          <StoryUpload onStoryCreated={handleStoryCreated} />
          <StoryFeed key={refresh_feed} />
        </div>
      </div>
    </>
  )
}

export default Stories
