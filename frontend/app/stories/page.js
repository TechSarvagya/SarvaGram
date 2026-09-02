'use client'

import { useState } from 'react'
import Navbar from '../../src/components/Navbar'
import StoryUpload from '../../src/components/StoryUpload'
import StoryFeed from '../../src/components/StoryFeed'

const Stories = () => {
  const [refresh, setRefresh] = useState(false)

  const handleStoryUploaded = () => {
    setRefresh(!refresh)
  }

  return (
    <>
      <Navbar />
      <div className="stories-page">
        <div className="stories-page-container">
          <StoryUpload onStoryUploaded={handleStoryUploaded} onStoryCreated={handleStoryUploaded} />
          <StoryFeed key={refresh} />
        </div>
      </div>
    </>
  )
}

export default Stories
