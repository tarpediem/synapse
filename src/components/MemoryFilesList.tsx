import { useState } from 'react'
import type { MemoryFile } from '../types/openclaw'
import { useMemoryFileContent } from '../hooks/useOpenClaw'

interface MemoryFilesListProps {
  files: MemoryFile[]
  loading: boolean
  error?: string | null
  agentId?: string
}

export function MemoryFilesList({ 
  files, 
  loading, 
  error, 
  agentId = 'main' 
}: MemoryFilesListProps) {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin w-6 h-6 border-2 border-purple-400 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-red-400 text-sm py-4 text-center">
        ⚠️ {error}
      </div>
    )
  }

  if (files.length === 0) {
    return (
      <div className="text-gray-500 text-sm py-4 text-center">
        No memory files found
      </div>
    )
  }

  // Group files by type
  const persistent = files.filter(f => f.type === 'persistent')
  const daily = files.filter(f => f.type === 'daily').sort((a, b) => b.name.localeCompare(a.name))
  const other = files.filter(f => f.type === 'other')

  return (
    <div className="space-y-4">
      {/* Persistent memory */}
      {persistent.length > 0 && (
        <div>
          <h4 className="text-xs uppercase text-gray-500 mb-2 flex items-center gap-1">
            <span>🧠</span> Long-term Memory
          </h4>
          <div className="space-y-1">
            {persistent.map((file) => (
              <MemoryFileRow
                key={file.path}
                file={file}
                selected={selectedFile === file.path}
                onSelect={() => setSelectedFile(selectedFile === file.path ? null : file.path)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Daily notes */}
      {daily.length > 0 && (
        <div>
          <h4 className="text-xs uppercase text-gray-500 mb-2 flex items-center gap-1">
            <span>📅</span> Daily Notes ({daily.length})
          </h4>
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {daily.map((file) => (
              <MemoryFileRow
                key={file.path}
                file={file}
                selected={selectedFile === file.path}
                onSelect={() => setSelectedFile(selectedFile === file.path ? null : file.path)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Other files */}
      {other.length > 0 && (
        <div>
          <h4 className="text-xs uppercase text-gray-500 mb-2 flex items-center gap-1">
            <span>📄</span> Other
          </h4>
          <div className="space-y-1">
            {other.map((file) => (
              <MemoryFileRow
                key={file.path}
                file={file}
                selected={selectedFile === file.path}
                onSelect={() => setSelectedFile(selectedFile === file.path ? null : file.path)}
              />
            ))}
          </div>
        </div>
      )}

      {/* File content preview */}
      {selectedFile && (
        <MemoryFilePreview agentId={agentId} filePath={selectedFile} />
      )}
    </div>
  )
}

function MemoryFileRow({ 
  file, 
  selected, 
  onSelect 
}: { 
  file: MemoryFile
  selected: boolean
  onSelect: () => void 
}) {
  const icon = file.type === 'persistent' ? '🧠' : file.type === 'daily' ? '📅' : '📄'
  
  return (
    <button
      onClick={onSelect}
      className={`
        w-full flex items-center justify-between px-3 py-2 rounded-lg text-left
        transition-colors text-sm
        ${selected 
          ? 'bg-purple-500/20 border border-purple-500/30' 
          : 'bg-white/5 hover:bg-white/10 border border-transparent'}
      `}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span>{icon}</span>
        <span className="truncate">{file.name}</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-500 flex-shrink-0">
        <span>{formatFileSize(file.size)}</span>
        <span>{formatDate(file.modified)}</span>
      </div>
    </button>
  )
}

function MemoryFilePreview({ agentId, filePath }: { agentId: string; filePath: string }) {
  const { content, loading, error } = useMemoryFileContent(agentId, filePath)

  return (
    <div className="mt-4 p-4 bg-black/30 rounded-lg border border-white/10">
      <div className="flex items-center justify-between mb-2">
        <h5 className="text-sm font-medium text-gray-300">Preview</h5>
        {loading && (
          <div className="animate-spin w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full" />
        )}
      </div>
      
      {error ? (
        <div className="text-red-400 text-sm">⚠️ {error}</div>
      ) : content ? (
        <pre className="text-xs text-gray-400 whitespace-pre-wrap overflow-x-auto max-h-80">
          {content.slice(0, 2000)}
          {content.length > 2000 && '\n\n... (truncated)'}
        </pre>
      ) : (
        <div className="text-gray-500 text-sm">Loading...</div>
      )}
    </div>
  )
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return dateStr
  }
}
