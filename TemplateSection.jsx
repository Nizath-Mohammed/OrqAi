import { useState } from 'react'
import { ChevronDown, ChevronRight, Zap } from 'lucide-react'
import { WORKFLOW_TEMPLATES } from '../../data/workflowTemplates'
import { useWorkflowStore } from '../../store/workflowStore'

export default function TemplateSection() {
  const [open, setOpen] = useState(true)
  const setPendingTemplate = useWorkflowStore(s => s.setPendingTemplate)
  const setCeoTask = useWorkflowStore(s => s.setCeoTask)

  const handleSelect = (tpl) => {
    setPendingTemplate(tpl)
    setCeoTask(tpl.ceoTask)
  }

  return (
    <div style={{ borderTop: '0.5px solid rgba(255,255,255,0.08)', paddingTop: '4px' }}>
      {/* Section header */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 14px 8px 14px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        <Zap size={11} color="rgba(255,255,255,0.35)" />
        <span style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: '11px',
          fontWeight: 600,
          color: 'rgba(255,255,255,0.5)',
          flex: 1,
          textAlign: 'left',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          Templates
        </span>
        {open
          ? <ChevronDown size={11} color="rgba(255,255,255,0.3)" />
          : <ChevronRight size={11} color="rgba(255,255,255,0.3)" />
        }
      </button>

      {open && (
        <div style={{ padding: '0 8px 12px 8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {WORKFLOW_TEMPLATES.map(tpl => (
            <TemplateCard key={tpl.id} tpl={tpl} onSelect={() => handleSelect(tpl)} />
          ))}
        </div>
      )}
    </div>
  )
}

function TemplateCard({ tpl, onSelect }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        padding: '8px 10px',
        background: hovered ? 'rgba(255,255,255,0.05)' : 'transparent',
        border: `0.5px solid ${hovered ? `${tpl.color}50` : 'rgba(255,255,255,0.06)'}`,
        borderRadius: '7px',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.15s ease',
        width: '100%',
      }}
    >
      {/* Color dot */}
      <div style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: tpl.color,
        marginTop: '3px',
        flexShrink: 0,
        boxShadow: hovered ? `0 0 6px 1px ${tpl.color}60` : 'none',
        transition: 'box-shadow 0.15s ease',
      }} />
      <div>
        <div style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: '12px',
          fontWeight: 500,
          color: hovered ? '#fff' : 'rgba(255,255,255,0.7)',
          transition: 'color 0.15s ease',
        }}>
          {tpl.name}
        </div>
        <div style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '9px',
          color: 'rgba(255,255,255,0.3)',
          marginTop: '2px',
        }}>
          {tpl.description}
        </div>
      </div>
    </button>
  )
}
