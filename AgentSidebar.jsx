import { useState, useRef, useEffect } from 'react';
import { AGENT_TEMPLATES } from '../../data/templates';
import { useWorkflowStore } from '../../store/workflowStore';
import AgentItem from './AgentItem';
import TemplateSection from './TemplateSection';

export default function AgentSidebar() {
  const nodes = useWorkflowStore(state => state.nodes);
  const [width, setWidth] = useState(200);
  const isResizing = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing.current) return;
      let newWidth = e.clientX;
      if (newWidth < 160) newWidth = 160;
      if (newWidth > 280) newWidth = 280;
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      if (isResizing.current) {
        isResizing.current = false;
        document.body.style.cursor = 'default';
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div style={{
      width: `${width}px`,
      minWidth: '160px',
      maxWidth: '280px',
      height: '100%',
      backgroundColor: 'rgba(255,255,255,0.02)',
      borderRight: '0.5px solid rgba(255,255,255,0.08)',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      flexShrink: 0
    }} className="glass">
      
      {/* Resizer */}
      <div 
        onMouseDown={(e) => {
          e.preventDefault();
          isResizing.current = true;
          document.body.style.cursor = 'col-resize';
        }}
        style={{
          position: 'absolute',
          right: '-3px',
          top: 0,
          bottom: 0,
          width: '6px',
          cursor: 'col-resize',
          zIndex: 10
        }}
      />

      {/* Header */}
      <div style={{ padding: '24px 14px 16px 14px', borderBottom: '0.5px solid rgba(255,255,255,0.08)' }}>
        <h2 style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: '18px',
          fontWeight: 600,
          color: '#ffffff',
          margin: 0,
          marginBottom: '4px'
        }}>
          Agents
        </h2>
        <p style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.35)',
          margin: 0
        }}>
          drag to canvas
        </p>
      </div>

      {/* Agent List */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '12px 0'
      }}>
        {AGENT_TEMPLATES.map(template => (
          <AgentItem key={template.id} template={template} />
        ))}
      </div>

      {/* Templates section */}
      <TemplateSection />

      {/* Footer */}
      <div style={{
        padding: '16px 14px',
        borderTop: '0.5px solid rgba(255,255,255,0.08)'
      }}>
        <p style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '11px',
          color: 'rgba(255,255,255,0.35)',
          margin: 0,
          textAlign: 'center'
        }}>
          {nodes.length} agent{nodes.length !== 1 ? 's' : ''} on canvas
        </p>
      </div>

    </div>
  );
}
