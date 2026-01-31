#!/usr/bin/env node
/**
 * Filesystem API Server for Synapse Dashboard
 * Exposes skills and memory files that aren't available via /tools/invoke
 */

import express from 'express'
import cors from 'cors'
import { readFileSync, readdirSync, existsSync, statSync } from 'fs'
import { join, basename } from 'path'
import { homedir } from 'os'

const app = express()
const PORT = 3335

app.use(cors())
app.use(express.json())

const HOME = homedir()
const WORKSPACE = join(HOME, 'clawd')
const NPM_SKILLS = join(HOME, '.npm-global/lib/node_modules/clawdbot/skills')
const LOCAL_SKILLS = join(WORKSPACE, 'skills')
const MEMORY_DIR = join(WORKSPACE, 'memory')

// GET /skills - List all skills
app.get('/skills', (req, res) => {
  const skills = []
  
  // Read from npm global skills
  try {
    if (existsSync(NPM_SKILLS)) {
      for (const name of readdirSync(NPM_SKILLS)) {
        const skillPath = join(NPM_SKILLS, name)
        const skillMd = join(skillPath, 'SKILL.md')
        if (existsSync(skillMd)) {
          // Try to extract description from SKILL.md
          let description = ''
          try {
            const content = readFileSync(skillMd, 'utf-8')
            const descMatch = content.match(/^#[^\\n]*\\n+([^\\n#]+)/m)
            if (descMatch) description = descMatch[1].trim().slice(0, 100)
          } catch {}
          
          skills.push({
            name,
            description,
            location: 'npm-global',
            path: skillPath
          })
        }
      }
    }
  } catch (e) {
    console.error('Error reading npm skills:', e.message)
  }
  
  // Read from local workspace skills
  try {
    if (existsSync(LOCAL_SKILLS)) {
      for (const name of readdirSync(LOCAL_SKILLS)) {
        // Skip if already in npm skills
        if (skills.find(s => s.name === name)) continue
        
        const skillPath = join(LOCAL_SKILLS, name)
        const skillMd = join(skillPath, 'SKILL.md')
        if (existsSync(skillMd)) {
          let description = ''
          try {
            const content = readFileSync(skillMd, 'utf-8')
            const descMatch = content.match(/^#[^\\n]*\\n+([^\\n#]+)/m)
            if (descMatch) description = descMatch[1].trim().slice(0, 100)
          } catch {}
          
          skills.push({
            name,
            description,
            location: 'workspace',
            path: skillPath
          })
        }
      }
    }
  } catch (e) {
    console.error('Error reading local skills:', e.message)
  }
  
  res.json({ skills, count: skills.length })
})

// GET /memory - List memory files
app.get('/memory', (req, res) => {
  const files = []
  
  // MEMORY.md
  const memoryMd = join(WORKSPACE, 'MEMORY.md')
  if (existsSync(memoryMd)) {
    const stat = statSync(memoryMd)
    files.push({
      name: 'MEMORY.md',
      path: 'MEMORY.md',
      type: 'main',
      modified: stat.mtime.toISOString(),
      size: stat.size
    })
  }
  
  // Daily notes in memory/
  try {
    if (existsSync(MEMORY_DIR)) {
      for (const name of readdirSync(MEMORY_DIR)) {
        if (!name.endsWith('.md')) continue
        const filePath = join(MEMORY_DIR, name)
        const stat = statSync(filePath)
        files.push({
          name,
          path: `memory/${name}`,
          type: name.match(/^\\d{4}-\\d{2}-\\d{2}/) ? 'daily' : 'other',
          modified: stat.mtime.toISOString(),
          size: stat.size
        })
      }
    }
  } catch (e) {
    console.error('Error reading memory dir:', e.message)
  }
  
  // Sort by modified date (newest first)
  files.sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime())
  
  res.json({ files, count: files.length })
})

// GET /memory/content - Read a specific file
app.get('/memory/content', (req, res) => {
  const { path: filePath } = req.query
  if (!filePath || typeof filePath !== 'string') {
    return res.status(400).json({ error: 'Missing path parameter' })
  }
  
  // Security: only allow reading from workspace
  const fullPath = join(WORKSPACE, filePath)
  if (!fullPath.startsWith(WORKSPACE)) {
    return res.status(403).json({ error: 'Access denied' })
  }
  
  if (!existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found' })
  }
  
  try {
    const content = readFileSync(fullPath, 'utf-8')
    res.json({ content, path: filePath })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', port: PORT })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`📁 Synapse FS Server running on http://0.0.0.0:${PORT}`)
})
