#!/usr/bin/env node
/**
 * Synapse API Server
 * Exposes OpenClaw gateway data via REST API
 */

import express from 'express'
import cors from 'cors'
import { readFileSync, readdirSync, existsSync } from 'fs'
import { join } from 'path'
import { homedir } from 'os'

const app = express()
const PORT = 3334

app.use(cors())
app.use(express.json())

const CLAWDBOT_DIR = join(homedir(), '.clawdbot')
const AGENTS_DIR = join(CLAWDBOT_DIR, 'agents')
const WORKSPACE_DIR = join(homedir(), 'clawd')

// Helper to safely read JSON
function readJson(path) {
  try {
    if (!existsSync(path)) return null
    return JSON.parse(readFileSync(path, 'utf-8'))
  } catch (e) {
    console.error(`Error reading ${path}:`, e.message)
    return null
  }
}

// GET /api/status - Gateway status
app.get('/api/status', (req, res) => {
  const config = readJson(join(CLAWDBOT_DIR, 'clawdbot.json'))
  res.json({
    status: 'running',
    version: config?.version || 'unknown',
    channels: Object.keys(config?.channels || {}),
    uptime: process.uptime()
  })
})

// GET /api/sessions - Active sessions
app.get('/api/sessions', (req, res) => {
  const sessions = []
  
  try {
    const agentDirs = readdirSync(AGENTS_DIR)
    for (const agentId of agentDirs) {
      const sessionsFile = join(AGENTS_DIR, agentId, 'sessions', 'sessions.json')
      const data = readJson(sessionsFile)
      if (data?.sessions) {
        for (const [key, session] of Object.entries(data.sessions)) {
          sessions.push({
            sessionKey: key,
            agentId,
            kind: session.kind || 'unknown',
            channel: session.channel,
            lastActivity: session.lastActivity,
            messageCount: session.messageCount
          })
        }
      }
    }
  } catch (e) {
    console.error('Error reading sessions:', e.message)
  }
  
  // Sort by last activity
  sessions.sort((a, b) => {
    const ta = a.lastActivity ? new Date(a.lastActivity).getTime() : 0
    const tb = b.lastActivity ? new Date(b.lastActivity).getTime() : 0
    return tb - ta
  })
  
  res.json({ sessions: sessions.slice(0, 50) })
})

// GET /api/cron/list - Cron jobs
app.get('/api/cron/list', (req, res) => {
  const cronFile = join(CLAWDBOT_DIR, 'cron.json')
  const data = readJson(cronFile) || { jobs: [] }
  res.json(data)
})

// GET /api/nodes/status - Connected nodes
app.get('/api/nodes/status', (req, res) => {
  // For now, return static data - would need WS connection to get live data
  res.json({
    nodes: [
      { id: 'crevette', name: 'crevette', platform: 'linux', status: 'online' }
    ]
  })
})

// GET /api/agents - Configured agents
app.get('/api/agents', (req, res) => {
  const config = readJson(join(CLAWDBOT_DIR, 'clawdbot.json'))
  const agents = []
  
  if (config?.agents?.list) {
    for (const agent of config.agents.list) {
      agents.push({
        id: agent.id,
        name: agent.id,
        workspace: agent.workspace,
        status: 'active'
      })
    }
  }
  
  // Add main agent
  agents.unshift({
    id: 'main',
    name: 'Louise',
    workspace: WORKSPACE_DIR,
    status: 'active'
  })
  
  res.json({ agents })
})

// GET /api/skills - Loaded skills
app.get('/api/skills', (req, res) => {
  const skills = []
  const skillsDir = join(WORKSPACE_DIR, 'skills')
  
  try {
    if (existsSync(skillsDir)) {
      const dirs = readdirSync(skillsDir)
      for (const dir of dirs) {
        const skillPath = join(skillsDir, dir, 'SKILL.md')
        if (existsSync(skillPath)) {
          skills.push({
            name: dir,
            version: '1.0.0',
            location: skillPath
          })
        }
      }
    }
  } catch (e) {
    console.error('Error reading skills:', e.message)
  }
  
  // Also check npm global skills
  const npmSkillsDir = join(homedir(), '.npm-global/lib/node_modules/clawdbot/skills')
  try {
    if (existsSync(npmSkillsDir)) {
      const dirs = readdirSync(npmSkillsDir)
      for (const dir of dirs) {
        if (!skills.find(s => s.name === dir)) {
          skills.push({
            name: dir,
            version: '1.0.0',
            location: join(npmSkillsDir, dir)
          })
        }
      }
    }
  } catch (e) {}
  
  res.json({ skills })
})

// GET /api/memory - Memory files
app.get('/api/memory', (req, res) => {
  const files = []
  const memoryDir = join(WORKSPACE_DIR, 'memory')
  
  try {
    // MEMORY.md
    const memoryFile = join(WORKSPACE_DIR, 'MEMORY.md')
    if (existsSync(memoryFile)) {
      files.push({
        path: 'MEMORY.md',
        name: 'MEMORY.md',
        type: 'main'
      })
    }
    
    // Daily notes
    if (existsSync(memoryDir)) {
      const dailyFiles = readdirSync(memoryDir).filter(f => f.endsWith('.md'))
      for (const f of dailyFiles) {
        files.push({
          path: `memory/${f}`,
          name: f,
          type: 'daily'
        })
      }
    }
  } catch (e) {
    console.error('Error reading memory:', e.message)
  }
  
  res.json({ files })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🧠 Synapse API Server running on http://0.0.0.0:${PORT}`)
})
