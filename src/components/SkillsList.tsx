import type { Skill } from '../types/openclaw'

interface SkillsListProps {
  skills: Skill[]
  loading: boolean
  error?: string | null
}

export function SkillsList({ skills, loading, error }: SkillsListProps) {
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

  if (skills.length === 0) {
    return (
      <div className="text-gray-500 text-sm py-4 text-center">
        No skills loaded
      </div>
    )
  }

  // Group skills by location
  const grouped = skills.reduce((acc, skill) => {
    const loc = skill.location || 'unknown'
    if (!acc[loc]) acc[loc] = []
    acc[loc].push(skill)
    return acc
  }, {} as Record<string, Skill[]>)

  const locationLabels: Record<string, { label: string; icon: string }> = {
    bundled: { label: 'Bundled', icon: '📦' },
    managed: { label: 'Managed', icon: '🔧' },
    workspace: { label: 'Workspace', icon: '📁' },
    unknown: { label: 'Other', icon: '❓' }
  }

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([location, locationSkills]) => {
        const { label, icon } = locationLabels[location] || locationLabels.unknown
        return (
          <div key={location}>
            <h4 className="text-xs uppercase text-gray-500 mb-2 flex items-center gap-1">
              <span>{icon}</span> {label} ({locationSkills.length})
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {locationSkills.map((skill) => (
                <SkillCard key={skill.name} skill={skill} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function SkillCard({ skill }: { skill: Skill }) {
  const emoji = skill.metadata?.openclaw?.emoji || '🔌'
  
  return (
    <div
      className={`
        p-3 rounded-lg border transition-colors cursor-default
        ${skill.enabled !== false
          ? 'bg-white/5 border-white/10 hover:border-green-500/30'
          : 'bg-white/2 border-white/5 opacity-60'}
      `}
      title={skill.description || skill.name}
    >
      <div className="flex items-start gap-2">
        <span className="text-lg">{emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="font-medium text-sm truncate">{skill.name}</div>
          {skill.description && (
            <div className="text-xs text-gray-500 truncate mt-0.5">
              {skill.description}
            </div>
          )}
        </div>
        {skill.enabled !== false && (
          <span className="w-2 h-2 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
        )}
      </div>
    </div>
  )
}
