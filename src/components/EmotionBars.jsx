const COLORS = {
  happy: '#1d9e75', neutral: '#888780', surprise: '#534ab7',
  sad: '#6b7280', angry: '#e24b4a', fear: '#ef9f27', disgust: '#a32d2d',
  confident: '#534ab7', calm: '#0f6e56', hesitant: '#ef9f27',
  anxious: '#e24b4a', excited: '#1d9e75',
}

export default function EmotionBars({ emotions }) {
  if (!emotions || Object.keys(emotions).length === 0)
    return <p style={{ fontSize: 13, color: '#999' }}>No data yet</p>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Object.entries(emotions).sort((a,b) => b[1]-a[1]).map(([label, pct]) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, width: 82, color: '#555', textTransform: 'capitalize', flexShrink: 0 }}>
            {label}
          </span>
          <div style={{ flex: 1, height: 6, background: '#f0f0ee', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', borderRadius: 4,
              background: COLORS[label] || '#888780', transition: 'width 0.6s ease' }} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 500, width: 36, textAlign: 'right',
            color: COLORS[label] || '#888780' }}>
            {pct}%
          </span>
        </div>
      ))}
    </div>
  )
}
