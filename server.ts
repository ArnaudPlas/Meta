import express from 'express'
import cors from 'cors'

const app = express()
app.use(express.json())
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }))

interface Bet {
  id: number
  name: string
  scoreScotland: number
  scoreFrance: number
  createdAt: string
}

let nextId = 1
const bets: Bet[] = []

// Get all bets
app.get('/api/bets', (_req, res) => {
  res.json(bets)
})

// Submit a new bet
app.post('/api/bets', (req, res) => {
  const { name, scoreScotland, scoreFrance } = req.body as {
    name: string
    scoreScotland: number
    scoreFrance: number
  }

  if (!name?.trim()) {
    res.status(400).json({ error: 'Name is required.' })
    return
  }

  if (scoreScotland == null || scoreFrance == null || scoreScotland < 0 || scoreFrance < 0) {
    res.status(400).json({ error: 'Valid scores are required (0 or above).' })
    return
  }

  const bet: Bet = {
    id: nextId++,
    name: name.trim(),
    scoreScotland: Math.round(scoreScotland),
    scoreFrance: Math.round(scoreFrance),
    createdAt: new Date().toISOString(),
  }

  bets.push(bet)
  res.status(201).json(bet)
})

// Delete a bet
app.delete('/api/bets/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const index = bets.findIndex((b) => b.id === id)
  if (index === -1) {
    res.status(404).json({ error: 'Bet not found.' })
    return
  }
  bets.splice(index, 1)
  res.json({ ok: true })
})

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

const PORT = parseInt(process.env.PORT ?? '3001', 10)
app.listen(PORT, () => {
  console.log(`\n  Rugby Betting API  →  http://localhost:${PORT}\n`)
})
