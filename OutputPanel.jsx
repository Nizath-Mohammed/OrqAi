import { useRef, useEffect, useState } from 'react'
import { X, Download } from 'lucide-react'
import { useWorkflowStore } from '../../store/workflowStore'
import AgentOutputCard from './AgentOutputCard'
import { api } from '../../services/api'

function downloadTxt(filename, content) {
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function OutputPanel({ onClose }) {
  const agentOutputs = useWorkflowStore(s => s.agentOutputs)
  const finalResult  = useWorkflowStore(s => s.finalResult)
  const nodes        = useWorkflowStore(s => s.nodes)

  // Slide-in animation
  const [visible, setVisible] = useState(false)
  const [refinement, setRefinement] = useState('')
  const [isRefining, setIsRefining] = useState(false)
  const [finalOutput, setFinalOutput] = useState(finalResult)

  // Keep finalOutput in sync with store
  useEffect(() => { setFinalOutput(finalResult) }, [finalResult])

  const handleRefine = async () => {
    if (!refinement.trim()) return
    setIsRefining(true)
    try {
      const refinementJobId = await api.refineOutput(refinement, finalOutput)
      if (!refinementJobId) throw new Error('No job ID returned from refine endpoint')

      // Use WebSocket — same pattern as main workflow
      const ws = new WebSocket(`ws://localhost:8000/ws/${refinementJobId}`)

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data)
        if (data.type === 'refinement_completed' && data.data?.result) {
          setFinalOutput(data.data.result)
          setRefinement('')
          setIsRefining(false)
          ws.close()
        } else if (data.type === 'refinement_error') {
          console.error('Refinement error from backend:', data.data?.error)
          setIsRefining(false)
          ws.close()
        }
      }

      ws.onerror = () => {
        console.error('Refinement WebSocket error')
        setIsRefining(false)
      }

      // Safety timeout — close after 2 minutes
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.close()
          setIsRefining(false)
        }
      }, 120_000)

    } catch (error) {
      console.error('Refinement error:', error)
      setIsRefining(false)
    }
  }
  useEffect(() => {
    // Defer one frame so transform transition fires
    const id = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const handleClose = () => {
    setVisible(false)
    setTimeout(onClose, 220) // wait for exit transition
  }

  // Build ordered card list: worker agents first, CEO last
  const workerCards = []
  let ceoCard = null

  // Use canvas node order for consistent layout
  nodes.forEach(node => {
    const { template } = node.data
    const agentName = template.name
    const output = agentOutputs[agentName] ?? agentOutputs[agentName.toLowerCase()]

    const card = (
      <AgentOutputCard
        key={node.id}
        agentName={agentName}
        output={output}
        template={template.role}
        isCeo={template.isManager}
      />
    )

    if (template.isManager) {
      ceoCard = (
        <AgentOutputCard
          key={node.id + '_final'}
          agentName={agentName}
          output={finalOutput || output}
          template={template.role}
          isCeo={true}
        />
      )
    } else {
      workerCards.push(card)
    }
  })

  // Fallback: if no nodes tracked, show raw agentOutputs
  const hasCards = workerCards.length > 0 || ceoCard
  const allOutputsText = [
    ...Object.entries(agentOutputs).map(([k, v]) => `=== ${k} ===\n${v}`),
    finalResult ? `=== FINAL RESULT ===\n${finalResult}` : ''
  ].filter(Boolean).join('\n\n')

  return (
    <div style={{
      width: '100%',
      height: '320px',
      background: 'rgba(0,0,0,0.97)',
      backdropFilter: 'blur(12px)',
      borderTop: '0.5px solid rgba(255,255,255,0.1)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      transform: visible ? 'translateY(0)' : 'translateY(100%)',
      transition: visible
        ? 'transform 0.3s cubic-bezier(0.16,1,0.3,1)'
        : 'transform 0.2s ease-in',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        height: '48px',
        borderBottom: '0.5px solid rgba(255,255,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        flexShrink: 0,
      }}>
        <span style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: '14px',
          fontWeight: 500,
          color: '#ffffff',
        }}>
          Workspace Output
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Export All */}
          <button
            onClick={() => downloadTxt('orqai_output.txt', allOutputsText)}
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              background: 'rgba(255,255,255,0.05)',
              border: '0.5px solid rgba(255,255,255,0.1)',
              borderRadius: '6px',
              padding: '4px 10px',
              color: 'rgba(255,255,255,0.6)',
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}
          >
            <Download size={12} />
            Export All
          </button>

          {/* Close */}
          <button
            onClick={handleClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'rgba(255,255,255,0.4)',
              display: 'flex', alignItems: 'center',
              padding: '4px',
              borderRadius: '4px',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '12px 16px',
      }}>
        {!hasCards && (
          <div style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '12px',
            color: 'rgba(255,255,255,0.25)',
          }}>
            No outputs available
          </div>
        )}

        {hasCards && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
          }}>
            {workerCards}
            {ceoCard}
          </div>
        )}

        {/* Refinement Section */}
        {finalOutput && (
          <div style={{
            marginTop: '24px',
            paddingTop: '24px',
            borderTop: '0.5px solid rgba(255,255,255,0.1)',
          }}>
            <p style={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: '13px',
              fontWeight: 500,
              color: 'rgba(255,255,255,0.7)',
              marginBottom: '10px',
            }}>
              Refine Output
            </p>
            <textarea
              value={refinement}
              onChange={(e) => setRefinement(e.target.value)}
              placeholder="Tell CEO how to improve (e.g., 'Make it shorter', 'Focus on cost analysis')"
              style={{
                width: '100%',
                height: '80px',
                background: 'rgba(0,0,0,0.3)',
                border: '0.5px solid rgba(255,255,255,0.2)',
                borderRadius: '6px',
                padding: '10px 12px',
                color: '#ffffff',
                fontSize: '12px',
                fontFamily: '"JetBrains Mono", monospace',
                resize: 'none',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(255,255,255,0.5)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.2)'}
            />
            <button
              onClick={handleRefine}
              disabled={isRefining}
              style={{
                marginTop: '10px',
                padding: '6px 16px',
                background: isRefining ? 'rgba(147,51,234,0.4)' : '#7c3aed',
                border: 'none',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
                fontFamily: '"Space Grotesk", sans-serif',
                cursor: isRefining ? 'not-allowed' : 'pointer',
                opacity: isRefining ? 0.6 : 1,
                transition: 'all 0.15s ease',
              }}
            >
              {isRefining ? 'Refining...' : 'Refine Output'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
