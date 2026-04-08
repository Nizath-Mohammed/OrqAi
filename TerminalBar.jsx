import { useEffect, useRef } from 'react'
import { Terminal } from 'lucide-react'
import { useWorkflowStore } from '../../store/workflowStore'

const TYPE_META = {
  ceo_decomposing:     { icon: '⟳', color: '#a78bfa', label: 'PLANNING' },
  ceo_decomposed:      { icon: '✦', color: '#a78bfa', label: 'ASSIGNED' },
  agent_started:       { icon: '▶', color: '#3b82f6', label: 'STARTED' },
  agent_completed:     { icon: '✓', color: '#10b981', label: 'DONE' },
  agent_error:         { icon: '⚠', color: '#ef4444', label: 'ERROR' },
  agent_failed_partial:{ icon: '◐', color: '#f97316', label: 'PARTIAL' },
  job_completed:       { icon: '★', color: '#fbbf24', label: 'COMPLETE' },
  job_failed:          { icon: '✕', color: '#ef4444', label: 'FAILED' },
  job_started:         { icon: '◉', color: '#22d3ee', label: 'JOB' },
  memory:              { icon: '◈', color: '#a78bfa', label: 'MEMORY' },
  error:               { icon: '!', color: '#ef4444', label: 'ERROR' },
  system:              { icon: '·', color: '#22d3ee', label: 'SYS' },
}

const getTypeMeta = (type) =>
  TYPE_META[type] ?? { icon: '·', color: 'rgba(255,255,255,0.3)', label: type?.toUpperCase()?.slice(0, 8) ?? 'EVENT' }

function buildContent(event) {
  const parts = []
  if (event.agent) parts.push(event.agent)
  if (event.task) parts.push(`→ ${event.task}`)
  if (event.message) parts.push(event.message)
  if (event.outputLength) parts.push(`[${event.outputLength} chars]`)
  return parts.join('  ')
}

export default function TerminalBar({ events = [] }) {
  const jobStatus = useWorkflowStore(s => s.jobStatus)
  const scrollRef = useRef(null)

  // Auto-scroll to bottom on new events
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [events])

  if (jobStatus === 'idle' || jobStatus === 'completed') return null

  const isRunning = jobStatus === 'running'
  const dotColor = isRunning ? '#4ade80' : '#ef4444'

  return (
    <div style={{
      height: '192px',        // h-48
      width: '100%',
      background: '#000',
      borderTop: '0.5px solid rgba(255,255,255,0.1)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      overflow: 'hidden',
      fontFamily: '"JetBrains Mono", monospace',
    }}>
      {/* Header */}
      <div style={{
        height: '32px',
        background: 'rgba(255,255,255,0.04)',
        borderBottom: '0.5px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 14px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Terminal size={14} color="rgba(255,255,255,0.4)" />
          <span style={{
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: '12px',
            color: 'rgba(255,255,255,0.7)',
            fontWeight: 500,
          }}>
            orqai$
          </span>
          {/* live status dot */}
          <div style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: dotColor,
            animation: isRunning ? 'termDotBlink 1.2s infinite' : 'none',
          }} />
          <style>{`
            @keyframes termDotBlink {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.2; }
            }
          `}</style>
        </div>
        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>
          {events.length} event{events.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Event body */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '4px 0',
        }}
      >
        {events.length === 0 && (
          <div style={{
            padding: '8px 14px',
            fontSize: '11px',
            color: 'rgba(255,255,255,0.2)',
          }}>
            Waiting for events…
          </div>
        )}

        {events.map(ev => {
          const meta = getTypeMeta(ev.type)
          const content = buildContent(ev)
          const agentName = ev.agent

          return (
            <div
              key={ev.id}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '10px',
                padding: '2px 14px',
                fontSize: '11px',
                lineHeight: '18px',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* Timestamp */}
              <span style={{
                width: '64px',
                color: 'rgba(255,255,255,0.25)',
                flexShrink: 0,
                fontSize: '10px',
              }}>
                {ev.timestamp}
              </span>

              {/* Icon */}
              <span style={{
                color: meta.color,
                fontSize: '12px',
                flexShrink: 0,
                width: '14px',
                textAlign: 'center',
              }}>
                {meta.icon}
              </span>

              {/* Type badge */}
              <span style={{
                width: '80px',
                flexShrink: 0,
                color: meta.color,
                fontSize: '10px',
                letterSpacing: '0.05em',
              }}>
                {meta.label}
              </span>

              {/* Content */}
              <span style={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                color: 'rgba(255,255,255,0.5)',
              }}>
                {agentName && (
                  <span style={{ color: '#93c5fd', marginRight: '6px' }}>
                    {agentName}
                  </span>
                )}
                {content.replace(agentName ?? '', '').trim()}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
