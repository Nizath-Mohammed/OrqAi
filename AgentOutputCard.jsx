import { Download, CheckCircle, Loader, AlertCircle } from 'lucide-react'

const STATUS_META = {
  completed: { label: 'completed', color: '#4ade80', bg: 'rgba(74,222,128,0.1)', Icon: CheckCircle },
  running:   { label: 'running',   color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  Icon: Loader },
  error:     { label: 'error',     color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   Icon: AlertCircle },
  idle:      { label: 'idle',      color: 'rgba(255,255,255,0.3)', bg: 'rgba(255,255,255,0.05)', Icon: null },
}

function downloadTxt(filename, content) {
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function AgentOutputCard({ agentName, output, template, isCeo = false }) {
  const status = output ? 'completed' : 'idle'
  const meta   = STATUS_META[status] ?? STATUS_META.idle
  const StatusIcon = meta.Icon

  const displayOutput = typeof output === 'object' ? JSON.stringify(output, null, 2) : String(output ?? '')

  return (
    <div style={{
      background: 'rgba(255,255,255,0.04)',
      border: `0.5px solid ${isCeo ? 'rgba(52,211,153,0.3)' : 'rgba(255,255,255,0.08)'}`,
      borderRadius: '10px',
      padding: '14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      gridColumn: isCeo ? '1 / -1' : undefined,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: '13px',
          fontWeight: 600,
          color: '#ffffff',
        }}>
          {agentName}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Status badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            background: isCeo ? 'rgba(52,211,153,0.12)' : meta.bg,
            border: `0.5px solid ${isCeo ? 'rgba(52,211,153,0.4)' : meta.color + '50'}`,
            borderRadius: '4px',
            padding: '2px 8px',
          }}>
            {StatusIcon && <StatusIcon size={10} color={isCeo ? '#34d399' : meta.color} />}
            <span style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '9px',
              color: isCeo ? '#34d399' : meta.color,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
            }}>
              {isCeo ? 'Final Synthesis' : meta.label}
            </span>
          </div>
          {/* Export button (CEO always, others always too) */}
          <button
            onClick={() => downloadTxt(`${agentName.toLowerCase().replace(/\s+/g, '_')}.txt`, displayOutput)}
            title="Export as .txt"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'rgba(255,255,255,0.4)',
              padding: '2px',
              display: 'flex',
              alignItems: 'center',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
          >
            <Download size={12} />
          </button>
        </div>
      </div>

      {/* Meta */}
      {template && (
        <span style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '10px',
          color: 'rgba(255,255,255,0.35)',
        }}>
          {template}
        </span>
      )}

      {/* Output content */}
      {displayOutput ? (
        <div style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.85)',
          whiteSpace: 'pre-wrap',
          overflowY: 'auto',
          maxHeight: isCeo ? 'none' : '120px',
          lineHeight: '1.6',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: '6px',
          padding: '10px',
          border: '0.5px solid rgba(255,255,255,0.06)',
        }}>
          {displayOutput}
        </div>
      ) : (
        <div style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.2)',
          fontStyle: 'italic',
        }}>
          No output yet…
        </div>
      )}
    </div>
  )
}
