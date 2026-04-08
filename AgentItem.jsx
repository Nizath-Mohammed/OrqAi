import { useState } from 'react';
import { Crown } from 'lucide-react';

export default function AgentItem({ template, onDragStart }) {
  const [isHovered, setIsHovered] = useState(false);

  const handleDragStart = (e) => {
    e.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({
        type: 'agentNode',
        template: template
      })
    );
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStart) onDragStart(e);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        padding: '8px 14px',
        cursor: 'grab',
        transition: 'all 0.15s ease',
        backgroundColor: isHovered ? 'rgba(255,255,255,0.05)' : 'transparent',
      }}
    >
      <div style={{
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: template.color,
        marginRight: '12px',
        flexShrink: 0,
        boxShadow: isHovered ? `0 0 8px 1px ${template.color}40` : 'none',
        transition: 'all 0.15s ease',
      }} />
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '2px', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {template.isManager && <Crown size={10} color={template.color} />}
          <span style={{
            fontFamily: '"Space Grotesk", sans-serif',
            fontSize: '13px',
            color: '#ffffff',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            overflow: 'hidden'
          }}>
            {template.name}
          </span>
        </div>
        <span style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '10px',
          color: 'rgba(255,255,255,0.35)',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          overflow: 'hidden'
        }}>
          {template.role}
        </span>
      </div>
    </div>
  );
}
