import './Stories.css'

const StoryViewers = ({ story, viewers, loading, on_close }) => {
  return (
    <div className="story-viewers-modal-overlay" onClick={on_close}>
      <div className="story-viewers-modal" onClick={(e) => e.stopPropagation()}>
        <div className="story-viewers-header">
          <h3>👁 Story Viewers ({viewers.length})</h3>
          <button className="story-viewers-close-btn" onClick={on_close}>✕</button>
        </div>

        <div className="story-viewers-list">
          {loading ? (
            <div className="viewers-loading">Loading viewers...</div>
          ) : viewers.length === 0 ? (
            <div className="no-viewers">
              <p>No one has viewed your story yet</p>
            </div>
          ) : (
            viewers.map((view_item) => (
              <div key={view_item.id} className="viewer-item">
                <img
                  src={view_item.viewer.avatar || 'https://via.placeholder.com/48'}
                  alt={view_item.viewer.username}
                  className="viewer-avatar"
                />
                <div className="viewer-info">
                  <div className="viewer-username">{view_item.viewer.username}</div>
                  <div className="viewer-time">{getTimeAgo(view_item.viewed_at)}</div>
                </div>
              </div>
            ))
          )}
        </div>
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

export default StoryViewers
