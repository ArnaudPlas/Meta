import { useState, useEffect, type FormEvent } from 'react'

interface Bet {
  id: number
  name: string
  scoreScotland: number
  scoreFrance: number
  createdAt: string
}

export default function RugbyBetting() {
  const [bets, setBets] = useState<Bet[]>([])
  const [name, setName] = useState('')
  const [scoreScotland, setScoreScotland] = useState('')
  const [scoreFrance, setScoreFrance] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchBets = async () => {
    try {
      const res = await fetch('/api/bets')
      if (res.ok) {
        setBets(await res.json())
      }
    } catch {
      // silently retry on next poll
    }
  }

  useEffect(() => {
    fetchBets()
    const interval = setInterval(fetchBets, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Enter your name!')
      return
    }

    const sco = parseInt(scoreScotland, 10)
    const fra = parseInt(scoreFrance, 10)

    if (isNaN(sco) || isNaN(fra) || sco < 0 || fra < 0) {
      setError('Scores must be valid numbers (0 or above).')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/bets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), scoreScotland: sco, scoreFrance: fra }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Something went wrong.')
        return
      }

      setName('')
      setScoreScotland('')
      setScoreFrance('')
      await fetchBets()
    } catch {
      setError('Failed to submit. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/bets/${id}`, { method: 'DELETE' })
      await fetchBets()
    } catch {
      // ignore
    }
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.badge}>6 NATIONS 2026</div>
        <h1 style={styles.title}>
          <span style={styles.flagScotland}>&#127988;&#917607;&#917602;&#917619;&#917603;&#917620;&#917631;</span>
          {' '}Scotland vs France{' '}
          <span style={styles.flagFrance}>&#127467;&#127479;</span>
        </h1>
        <p style={styles.subtitle}>Place your score prediction below!</p>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formRow}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Jean-Pierre"
              style={styles.input}
              maxLength={30}
            />
          </div>
        </div>

        <div style={styles.scoreRow}>
          <div style={styles.scoreGroup}>
            <label style={styles.label}>
              Scotland
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={scoreScotland}
              onChange={(e) => setScoreScotland(e.target.value)}
              placeholder="0"
              style={{ ...styles.input, ...styles.scoreInput }}
            />
          </div>

          <span style={styles.vs}>–</span>

          <div style={styles.scoreGroup}>
            <label style={styles.label}>
              France
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={scoreFrance}
              onChange={(e) => setScoreFrance(e.target.value)}
              placeholder="0"
              style={{ ...styles.input, ...styles.scoreInput }}
            />
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Submitting...' : 'Submit My Prediction'}
        </button>
      </form>

      {/* Bets Table */}
      <section style={styles.tableSection}>
        <h2 style={styles.tableTitle}>
          All Predictions ({bets.length})
        </h2>

        {bets.length === 0 ? (
          <p style={styles.emptyState}>No predictions yet. Be the first!</p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={{ ...styles.th, textAlign: 'left' as const }}>Name</th>
                  <th style={styles.th}>Scotland</th>
                  <th style={styles.th}>France</th>
                  <th style={styles.th}>Winner</th>
                  <th style={{ ...styles.th, width: 50 }}></th>
                </tr>
              </thead>
              <tbody>
                {bets.map((bet) => {
                  const winner =
                    bet.scoreScotland > bet.scoreFrance
                      ? 'Scotland'
                      : bet.scoreFrance > bet.scoreScotland
                        ? 'France'
                        : 'Draw'

                  const winnerColor =
                    winner === 'Scotland'
                      ? '#60a5fa'
                      : winner === 'France'
                        ? '#f87171'
                        : '#a78bfa'

                  return (
                    <tr key={bet.id} style={styles.tr}>
                      <td style={{ ...styles.td, fontWeight: 600, textAlign: 'left' as const }}>
                        {bet.name}
                      </td>
                      <td style={{ ...styles.td, ...styles.scoreCell }}>
                        {bet.scoreScotland}
                      </td>
                      <td style={{ ...styles.td, ...styles.scoreCell }}>
                        {bet.scoreFrance}
                      </td>
                      <td style={{ ...styles.td, color: winnerColor, fontWeight: 600 }}>
                        {winner}
                      </td>
                      <td style={styles.td}>
                        <button
                          onClick={() => handleDelete(bet.id)}
                          style={styles.deleteBtn}
                          title="Remove"
                        >
                          &times;
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer style={styles.footer}>
        Auto-refreshes every 5 seconds. Share this page with your friends!
      </footer>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 600,
    margin: '0 auto',
    padding: '24px 16px',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  header: {
    textAlign: 'center',
    padding: '32px 0 8px',
  },
  badge: {
    display: 'inline-block',
    background: 'linear-gradient(135deg, #1e40af, #7c3aed)',
    color: '#fff',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 2,
    padding: '6px 16px',
    borderRadius: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 800,
    lineHeight: 1.2,
    marginBottom: 8,
  },
  flagScotland: { fontSize: 32 },
  flagFrance: { fontSize: 32 },
  subtitle: {
    fontSize: 15,
    color: '#94a3b8',
  },
  form: {
    background: '#1e293b',
    borderRadius: 16,
    padding: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  formRow: {
    display: 'flex',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  scoreRow: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: 12,
    justifyContent: 'center',
  },
  scoreGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: '#94a3b8',
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 10,
    border: '2px solid #334155',
    background: '#0f172a',
    color: '#e2e8f0',
    fontSize: 16,
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  scoreInput: {
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 700,
    maxWidth: 120,
  },
  vs: {
    fontSize: 24,
    fontWeight: 700,
    color: '#64748b',
    paddingBottom: 12,
  },
  error: {
    color: '#f87171',
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    padding: '14px 24px',
    borderRadius: 12,
    border: 'none',
    background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
    color: '#fff',
    fontSize: 16,
    fontWeight: 700,
    fontFamily: 'inherit',
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  tableSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  tableTitle: {
    fontSize: 18,
    fontWeight: 700,
  },
  emptyState: {
    textAlign: 'center',
    color: '#64748b',
    padding: 32,
    background: '#1e293b',
    borderRadius: 12,
  },
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: 12,
    background: '#1e293b',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    padding: '12px 16px',
    fontSize: 12,
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
    textAlign: 'center',
    borderBottom: '1px solid #334155',
  },
  tr: {
    borderBottom: '1px solid #1e293b',
  },
  td: {
    padding: '14px 16px',
    fontSize: 15,
    textAlign: 'center',
    borderBottom: '1px solid #262f3d',
  },
  scoreCell: {
    fontWeight: 700,
    fontSize: 18,
    fontVariantNumeric: 'tabular-nums',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: '#475569',
    fontSize: 20,
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: 6,
    lineHeight: 1,
  },
  footer: {
    textAlign: 'center',
    color: '#475569',
    fontSize: 13,
    padding: '16px 0',
  },
}
