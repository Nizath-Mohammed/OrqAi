import { useEffect, useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import api from '../utils/axios'
import { useWorkflowStore } from '../store/workflowStore'

export default function TemplateSelector({ onClose }) {
  const [templates, setTemplates] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const { setNodes, setEdges } = useWorkflowStore()

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/api/templates')
      setTemplates(response.data)
    } catch (err) {
      toast.error('Failed to load templates')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSelectTemplate = async (templateId) => {
    try {
      const response = await api.get(`/api/templates/${templateId}`)
      const template = response.data
      setNodes(template.nodes)
      setEdges(template.edges)
      toast.success(`Loaded: ${template.name}`)
      onClose()
    } catch (err) {
      toast.error('Failed to load template')
    }
  }

  if (isLoading) {
    return (
      <div style={{ padding: '20px', color: 'rgba(255,255,255,0.5)', fontFamily: '"JetBrains Mono", monospace', fontSize: '13px' }}>
        Loading templates...
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px', padding: '20px' }}>
      <Toaster position="top-right" />
      {templates.map((template) => (
        <div
          key={template.id}
          onClick={() => handleSelectTemplate(template.id)}
          style={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '16px', cursor: 'pointer', transition: 'all 0.2s' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#a78bfa'
            e.currentTarget.style.backgroundColor = 'rgba(167,139,250,0.05)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
            e.currentTarget.style.backgroundColor = '#111'
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: '8px', color: '#a78bfa', fontFamily: '"Space Grotesk", sans-serif', fontSize: '15px' }}>
            {template.name}
          </h3>
          <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.6)', marginBottom: '12px' }}>
            {template.description}
          </p>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', fontFamily: '"JetBrains Mono", monospace' }}>
            {template.category}
          </div>
        </div>
      ))}
    </div>
  )
}
