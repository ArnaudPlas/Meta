import { useState, CSSProperties } from 'react'
import type { AnalysisResult, Severity, TriggerStrength } from '../types'

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg: '#FAF8F4',
  bgDark: '#F2EDE4',
  white: '#FFFFFF',
  text: '#1C1714',
  textSoft: '#6B5E52',
  textMuted: '#9A8B7F',
  border: '#E0D4C4',
  borderLight: '#EDE5DC',
  accent: '#8B7355',
  accentLight: '#C4A882',
  accentXLight: '#F0E8DA',

  // Score tier colors
  excellent: '#2E6B45',
  excellentBg: '#EAF4EE',
  good: '#6B6B1A',
  goodBg: '#F5F5E0',
  fair: '#8B5A20',
  fairBg: '#FBF0E4',
  poor: '#7A2E3A',
  poorBg: '#F9ECED',

  // Severity
  sevHigh: '#7A2E3A',
  sevHighBg: '#F9ECED',
  sevMedium: '#8B5A20',
  sevMediumBg: '#FBF0E4',
  sevLow: '#2E6B45',
  sevLowBg: '#EAF4EE',
} as const

const FONT_SERIF = "'Cormorant Garamond', Georgia, serif"
const FONT_SANS = "'Inter', system-ui, -apple-system, sans-serif"

// ─── Score helpers ─────────────────────────────────────────────────────────────
function scoreColor(score: number) {
  if (score >= 8) return { fg: C.excellent, bg: C.excellentBg }
  if (score >= 6) return { fg: C.good, bg: C.goodBg }
  if (score >= 4) return { fg: C.fair, bg: C.fairBg }
  return { fg: C.poor, bg: C.poorBg }
}

function scoreLabel(score: number) {
  if (score >= 8) return 'Strong'
  if (score >= 6) return 'Good'
  if (score >= 4) return 'Fair'
  return 'Weak'
}

function overallGrade(score: number) {
  if (score >= 85) return 'A'
  if (score >= 75) return 'B+'
  if (score >= 65) return 'B'
  if (score >= 55) return 'C+'
  if (score >= 45) return 'C'
  return 'D'
}

function severityColors(severity: Severity) {
  if (severity === 'high') return { fg: C.sevHigh, bg: C.sevHighBg }
  if (severity === 'medium') return { fg: C.sevMedium, bg: C.sevMediumBg }
  return { fg: C.sevLow, bg: C.sevLowBg }
}

function strengthLabel(strength: TriggerStrength) {
  if (strength === 'strong') return 'Strong'
  if (strength === 'moderate') return 'Moderate'
  if (strength === 'weak') return 'Weak'
  return 'Absent'
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function Divider() {
  return (
    <div style={{
      height: 1,
      background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`,
      margin: '40px 0',
    }} />
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{
      fontFamily: FONT_SANS,
      fontSize: 10,
      fontWeight: 600,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: C.textMuted,
      marginBottom: 20,
    }}>
      {children}
    </p>
  )
}

function ScoreBar({ score }: { score: number }) {
  const { fg } = scoreColor(score)
  return (
    <div style={{
      height: 4,
      borderRadius: 2,
      background: C.borderLight,
      overflow: 'hidden',
    }}>
      <div style={{
        height: '100%',
        width: `${score * 10}%`,
        background: fg,
        borderRadius: 2,
        transition: 'width 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      }} />
    </div>
  )
}

function ScoreCard({
  label,
  icon,
  metric,
}: {
  label: string
  icon: string
  metric: { score: number; rationale: string }
}) {
  const [expanded, setExpanded] = useState(false)
  const { fg, bg } = scoreColor(metric.score)

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      style={{
        background: C.white,
        border: `1px solid ${C.borderLight}`,
        borderRadius: 12,
        padding: '20px 24px',
        cursor: 'pointer',
        transition: 'box-shadow 0.2s, border-color 0.2s',
        userSelect: 'none',
      }}
      onMouseEnter={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.boxShadow =
          '0 4px 20px rgba(28,23,20,0.08)'
        ;(e.currentTarget as HTMLDivElement).style.borderColor = C.accentLight
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
        ;(e.currentTarget as HTMLDivElement).style.borderColor = C.borderLight
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{
            fontFamily: FONT_SANS,
            fontSize: 12,
            fontWeight: 500,
            color: C.textSoft,
            letterSpacing: '0.04em',
          }}>
            {label}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontFamily: FONT_SANS,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.06em',
            color: fg,
            background: bg,
            padding: '2px 8px',
            borderRadius: 20,
          }}>
            {scoreLabel(metric.score)}
          </span>
          <span style={{
            fontFamily: FONT_SERIF,
            fontSize: 26,
            fontWeight: 500,
            color: fg,
            lineHeight: 1,
          }}>
            {metric.score}
          </span>
          <span style={{ fontFamily: FONT_SANS, fontSize: 11, color: C.textMuted }}>/ 10</span>
        </div>
      </div>

      <ScoreBar score={metric.score} />

      {expanded && (
        <p style={{
          marginTop: 14,
          fontFamily: FONT_SANS,
          fontSize: 13,
          lineHeight: 1.7,
          color: C.textSoft,
          borderTop: `1px solid ${C.borderLight}`,
          paddingTop: 14,
        }}>
          {metric.rationale}
        </p>
      )}

      {!expanded && (
        <p style={{
          marginTop: 10,
          fontFamily: FONT_SANS,
          fontSize: 11,
          color: C.textMuted,
          letterSpacing: '0.02em',
        }}>
          Click to see rationale ↓
        </p>
      )}
    </div>
  )
}

function TriggerRow({ trigger }: { trigger: AnalysisResult['triggers'][0] }) {
  const [expanded, setExpanded] = useState(false)

  const strengthDot = () => {
    const colors: Record<TriggerStrength, string> = {
      strong: C.excellent,
      moderate: C.good,
      weak: C.fair,
      none: C.border,
    }
    return colors[trigger.strength]
  }

  return (
    <div
      onClick={() => trigger.evidence ? setExpanded(!expanded) : undefined}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '12px 16px',
        background: trigger.present ? C.white : C.bg,
        border: `1px solid ${trigger.present ? C.borderLight : C.border}`,
        borderRadius: 10,
        cursor: trigger.evidence ? 'pointer' : 'default',
        opacity: trigger.present ? 1 : 0.65,
        transition: 'opacity 0.15s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: strengthDot(),
            flexShrink: 0,
          }} />
          <span style={{
            fontFamily: FONT_SANS,
            fontSize: 12,
            fontWeight: 500,
            color: C.text,
          }}>
            {trigger.name}
          </span>
        </div>
        <span style={{
          fontFamily: FONT_SANS,
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '0.06em',
          color: trigger.present ? strengthDot() : C.textMuted,
        }}>
          {strengthLabel(trigger.strength)}
        </span>
      </div>

      {expanded && trigger.evidence && (
        <p style={{
          fontFamily: FONT_SANS,
          fontSize: 11,
          fontStyle: 'italic',
          color: C.textSoft,
          borderTop: `1px solid ${C.borderLight}`,
          paddingTop: 8,
          lineHeight: 1.6,
        }}>
          "{trigger.evidence}"
        </p>
      )}
    </div>
  )
}

function WeaknessCard({ weakness }: { weakness: AnalysisResult['weaknesses'][0] }) {
  const { fg, bg } = severityColors(weakness.severity)
  const icons: Record<Severity, string> = { high: '⚠', medium: '◈', low: '◦' }

  return (
    <div style={{
      background: bg,
      border: `1px solid ${fg}22`,
      borderLeft: `3px solid ${fg}`,
      borderRadius: '0 10px 10px 0',
      padding: '14px 18px',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ fontSize: 14, color: fg, marginTop: 1, flexShrink: 0 }}>{icons[weakness.severity]}</span>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{
              fontFamily: FONT_SANS,
              fontSize: 12,
              fontWeight: 600,
              color: fg,
            }}>
              {weakness.issue}
            </span>
            <span style={{
              fontFamily: FONT_SANS,
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: fg,
              background: `${fg}18`,
              padding: '2px 7px',
              borderRadius: 20,
            }}>
              {weakness.severity}
            </span>
          </div>
          <p style={{
            fontFamily: FONT_SANS,
            fontSize: 12,
            color: C.textSoft,
            lineHeight: 1.65,
          }}>
            {weakness.explanation}
          </p>
        </div>
      </div>
    </div>
  )
}

function ImprovementCard({ improvement, index }: { improvement: AnalysisResult['improvements'][0]; index: number }) {
  return (
    <div style={{
      background: C.white,
      border: `1px solid ${C.borderLight}`,
      borderRadius: 12,
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '12px 20px',
        background: C.bgDark,
        borderBottom: `1px solid ${C.borderLight}`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <div style={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: C.accent,
          color: C.white,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_SANS,
          fontSize: 11,
          fontWeight: 600,
          flexShrink: 0,
        }}>
          {index + 1}
        </div>
        <span style={{
          fontFamily: FONT_SANS,
          fontSize: 12,
          fontWeight: 600,
          color: C.text,
        }}>
          {improvement.focus}
        </span>
      </div>

      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {improvement.original && (
          <div>
            <p style={{
              fontFamily: FONT_SANS,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: C.poor,
              marginBottom: 6,
            }}>
              Current
            </p>
            <p style={{
              fontFamily: FONT_SANS,
              fontSize: 13,
              color: C.textSoft,
              lineHeight: 1.6,
              fontStyle: 'italic',
              padding: '8px 12px',
              background: C.sevHighBg,
              borderRadius: 6,
              borderLeft: `2px solid ${C.poor}44`,
            }}>
              "{improvement.original}"
            </p>
          </div>
        )}

        <div>
          <p style={{
            fontFamily: FONT_SANS,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: C.excellent,
            marginBottom: 6,
          }}>
            Suggested
          </p>
          <p style={{
            fontFamily: FONT_SANS,
            fontSize: 13,
            color: C.text,
            lineHeight: 1.6,
            padding: '8px 12px',
            background: C.excellentBg,
            borderRadius: 6,
            borderLeft: `2px solid ${C.excellent}44`,
          }}>
            {improvement.suggestion}
          </p>
        </div>

        <p style={{
          fontFamily: FONT_SANS,
          fontSize: 12,
          color: C.textSoft,
          lineHeight: 1.6,
          paddingTop: 4,
          borderTop: `1px solid ${C.borderLight}`,
        }}>
          <span style={{ fontWeight: 500, color: C.accent }}>Expected impact: </span>
          {improvement.impact}
        </p>
      </div>
    </div>
  )
}

function OverallScoreRing({ score }: { score: number }) {
  const grade = overallGrade(score)
  const { fg, bg } = scoreColor(Math.round(score / 10))
  const circumference = 2 * Math.PI * 44
  const offset = circumference - (score / 100) * circumference

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8,
    }}>
      <div style={{ position: 'relative', width: 108, height: 108 }}>
        <svg width="108" height="108" viewBox="0 0 108 108">
          <circle cx="54" cy="54" r="44" fill="none" stroke={C.borderLight} strokeWidth="6" />
          <circle
            cx="54"
            cy="54"
            r="44"
            fill="none"
            stroke={fg}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 54 54)"
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}
          />
        </svg>
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <span style={{
            fontFamily: FONT_SERIF,
            fontSize: 28,
            fontWeight: 500,
            color: fg,
            lineHeight: 1,
          }}>
            {score}
          </span>
          <span style={{
            fontFamily: FONT_SANS,
            fontSize: 10,
            color: C.textMuted,
            marginTop: 2,
          }}>
            / 100
          </span>
        </div>
      </div>
      <div style={{
        fontFamily: FONT_SANS,
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: fg,
        background: bg,
        padding: '3px 10px',
        borderRadius: 20,
      }}>
        Grade {grade}
      </div>
    </div>
  )
}

// ─── Loading shimmer ───────────────────────────────────────────────────────────
function LoadingState() {
  const shimmer: CSSProperties = {
    background: `linear-gradient(90deg, ${C.borderLight} 25%, ${C.bgDark} 50%, ${C.borderLight} 75%)`,
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
    borderRadius: 8,
  }

  return (
    <div style={{ padding: '48px 0' }}>
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: `2px solid ${C.accentLight}`,
            borderTopColor: C.accent,
            animation: 'spin 0.8s linear infinite',
          }} />
          <p style={{
            fontFamily: FONT_SERIF,
            fontSize: 18,
            fontStyle: 'italic',
            color: C.textSoft,
          }}>
            Analyzing your copy…
          </p>
          <p style={{
            fontFamily: FONT_SANS,
            fontSize: 12,
            color: C.textMuted,
          }}>
            Claude is reading your ad through Prose's buyer lens
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        {[120, 90, 100, 80].map((h, i) => (
          <div key={i} style={{ ...shimmer, height: h }} />
        ))}
      </div>
      <div style={{ ...shimmer, height: 160, marginBottom: 12 }} />
      <div style={{ ...shimmer, height: 200 }} />
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────
export default function AdAnalyzer() {
  const [headline, setHeadline] = useState('')
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const canAnalyze = headline.trim().length > 0 && body.trim().length > 0 && !loading

  async function handleAnalyze() {
    if (!canAnalyze) return
    setLoading(true)
    setError(null)
    setAnalysis(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline: headline.trim(), body: body.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error ?? `Server error ${res.status}`)
      }

      setAnalysis(data as AnalysisResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setAnalysis(null)
    setError(null)
    setHeadline('')
    setBody('')
  }

  const inputStyle: CSSProperties = {
    width: '100%',
    background: C.white,
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    padding: '14px 16px',
    fontFamily: FONT_SANS,
    fontSize: 14,
    color: C.text,
    lineHeight: 1.6,
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: C.bg,
      paddingBottom: 80,
    }}>
      {/* Header */}
      <header style={{
        borderBottom: `1px solid ${C.border}`,
        background: C.white,
        padding: '0 24px',
      }}>
        <div style={{ maxWidth: 780, margin: '0 auto', padding: '20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{
              fontFamily: FONT_SANS,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: C.text,
            }}>
              Prose
            </p>
            <p style={{
              fontFamily: FONT_SERIF,
              fontSize: 13,
              fontStyle: 'italic',
              color: C.textSoft,
              marginTop: 2,
            }}>
              Ad Performance Analyzer
            </p>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: C.accentXLight,
            border: `1px solid ${C.borderLight}`,
            borderRadius: 20,
            padding: '5px 12px',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.excellent }} />
            <span style={{
              fontFamily: FONT_SANS,
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '0.08em',
              color: C.textSoft,
            }}>
              Powered by Claude Opus 4.6
            </span>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 780, margin: '0 auto', padding: '40px 24px 0' }}>
        {/* Input section */}
        {!analysis && (
          <div>
            <div style={{ marginBottom: 40, textAlign: 'center' }}>
              <h1 style={{
                fontFamily: FONT_SERIF,
                fontSize: 38,
                fontWeight: 400,
                color: C.text,
                lineHeight: 1.2,
                marginBottom: 12,
              }}>
                Know what's working<br />
                <em style={{ fontStyle: 'italic', color: C.accent }}>before you spend.</em>
              </h1>
              <p style={{
                fontFamily: FONT_SANS,
                fontSize: 14,
                color: C.textSoft,
                lineHeight: 1.7,
                maxWidth: 520,
                margin: '0 auto',
              }}>
                Paste any Prose ad into the fields below. Claude analyzes it through the
                lens of women 25–45 who've struggled to find haircare that actually works —
                then scores, flags weaknesses, and suggests specific improvements.
              </p>
            </div>

            <div style={{
              background: C.white,
              border: `1px solid ${C.border}`,
              borderRadius: 16,
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              boxShadow: '0 2px 24px rgba(28,23,20,0.06)',
            }}>
              <div>
                <label style={{
                  display: 'block',
                  fontFamily: FONT_SANS,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: C.textMuted,
                  marginBottom: 8,
                }}>
                  Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Your custom formula is waiting."
                  style={{ ...inputStyle, height: 48 } as CSSProperties}
                  onFocus={(e) => {
                    e.target.style.borderColor = C.accentLight
                    e.target.style.boxShadow = `0 0 0 3px ${C.accentXLight}`
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = C.border
                    e.target.style.boxShadow = 'none'
                  }}
                />
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontFamily: FONT_SANS,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: C.textMuted,
                  marginBottom: 8,
                }}>
                  Body Copy
                </label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="You've tried everything — the drugstore shampoo, the salon brand, the trending serum. Nothing sticks. That's because your hair has never had a formula built specifically for it…"
                  rows={7}
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = C.accentLight
                    e.target.style.boxShadow = `0 0 0 3px ${C.accentXLight}`
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = C.border
                    e.target.style.boxShadow = 'none'
                  }}
                />
              </div>

              {error && (
                <div style={{
                  padding: '12px 16px',
                  background: C.sevHighBg,
                  border: `1px solid ${C.poor}33`,
                  borderRadius: 8,
                  fontFamily: FONT_SANS,
                  fontSize: 13,
                  color: C.poor,
                }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleAnalyze}
                  disabled={!canAnalyze}
                  style={{
                    background: canAnalyze ? C.text : C.border,
                    color: canAnalyze ? C.white : C.textMuted,
                    border: 'none',
                    borderRadius: 8,
                    padding: '13px 32px',
                    fontFamily: FONT_SANS,
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    cursor: canAnalyze ? 'pointer' : 'not-allowed',
                    transition: 'background 0.15s, transform 0.1s',
                  }}
                  onMouseEnter={(e) => {
                    if (canAnalyze) (e.target as HTMLButtonElement).style.background = '#3D332C'
                  }}
                  onMouseLeave={(e) => {
                    if (canAnalyze) (e.target as HTMLButtonElement).style.background = C.text
                  }}
                  onMouseDown={(e) => {
                    if (canAnalyze) (e.target as HTMLButtonElement).style.transform = 'scale(0.98)'
                  }}
                  onMouseUp={(e) => {
                    if (canAnalyze) (e.target as HTMLButtonElement).style.transform = 'scale(1)'
                  }}
                >
                  Analyze Ad Copy →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && <LoadingState />}

        {/* Results */}
        {analysis && !loading && (
          <div>
            {/* Results header */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: 32,
              flexWrap: 'wrap',
              gap: 16,
            }}>
              <div>
                <p style={{
                  fontFamily: FONT_SANS,
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: C.textMuted,
                  marginBottom: 4,
                }}>
                  Analysis complete
                </p>
                <h2 style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 28,
                  fontWeight: 400,
                  color: C.text,
                }}>
                  Performance Report
                </h2>
              </div>
              <button
                onClick={handleReset}
                style={{
                  background: 'transparent',
                  border: `1px solid ${C.border}`,
                  borderRadius: 8,
                  padding: '9px 18px',
                  fontFamily: FONT_SANS,
                  fontSize: 12,
                  color: C.textSoft,
                  cursor: 'pointer',
                  transition: 'border-color 0.15s, color 0.15s',
                }}
                onMouseEnter={(e) => {
                  ;(e.target as HTMLButtonElement).style.borderColor = C.accent
                  ;(e.target as HTMLButtonElement).style.color = C.accent
                }}
                onMouseLeave={(e) => {
                  ;(e.target as HTMLButtonElement).style.borderColor = C.border
                  ;(e.target as HTMLButtonElement).style.color = C.textSoft
                }}
              >
                ← Analyze New Ad
              </button>
            </div>

            {/* Ad copy reviewed */}
            <div style={{
              background: C.bgDark,
              border: `1px solid ${C.border}`,
              borderRadius: 12,
              padding: '20px 24px',
              marginBottom: 32,
            }}>
              <p style={{
                fontFamily: FONT_SANS,
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: C.textMuted,
                marginBottom: 8,
              }}>
                Copy Reviewed
              </p>
              <p style={{ fontFamily: FONT_SANS, fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 4 }}>
                {headline}
              </p>
              <p style={{ fontFamily: FONT_SANS, fontSize: 12, color: C.textSoft, lineHeight: 1.6 }}>
                {body.length > 200 ? body.slice(0, 200) + '…' : body}
              </p>
            </div>

            {/* Overall score + assessment */}
            <div style={{
              background: C.white,
              border: `1px solid ${C.borderLight}`,
              borderRadius: 14,
              padding: '28px 32px',
              display: 'flex',
              gap: 28,
              alignItems: 'center',
              marginBottom: 12,
              flexWrap: 'wrap',
            }}>
              <OverallScoreRing score={analysis.overallScore} />
              <div style={{ flex: 1, minWidth: 240 }}>
                <p style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 16,
                  fontStyle: 'italic',
                  color: C.textSoft,
                  lineHeight: 1.7,
                  marginBottom: 16,
                }}>
                  "{analysis.overallAssessment}"
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 13 }}>✦</span>
                    <div>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 11, fontWeight: 600, color: C.excellent }}>
                        Top Strength:{' '}
                      </span>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 12, color: C.textSoft }}>
                        {analysis.topStrength}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 13 }}>⚬</span>
                    <div>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 11, fontWeight: 600, color: C.poor }}>
                        Top Weakness:{' '}
                      </span>
                      <span style={{ fontFamily: FONT_SANS, fontSize: 12, color: C.textSoft }}>
                        {analysis.topWeakness}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Divider />

            {/* Score cards */}
            <SectionLabel>Dimension Scores — click to expand</SectionLabel>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 12,
              marginBottom: 0,
            }}>
              <ScoreCard
                label="Emotional Resonance"
                icon="◍"
                metric={analysis.scores.emotionalResonance}
              />
              <ScoreCard
                label="Clarity"
                icon="◎"
                metric={analysis.scores.clarity}
              />
              <ScoreCard
                label="Specificity"
                icon="◈"
                metric={analysis.scores.specificity}
              />
              <ScoreCard
                label="Urgency"
                icon="◉"
                metric={analysis.scores.urgency}
              />
            </div>

            <Divider />

            {/* Psychological triggers */}
            <SectionLabel>Psychological Triggers — click to see evidence</SectionLabel>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 8,
            }}>
              {analysis.triggers.map((trigger) => (
                <TriggerRow key={trigger.name} trigger={trigger} />
              ))}
            </div>

            <Divider />

            {/* Weaknesses */}
            {analysis.weaknesses.length > 0 && (
              <div style={{ marginBottom: 0 }}>
                <SectionLabel>Flagged Weaknesses</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {analysis.weaknesses
                    .sort((a, b) => {
                      const order = { high: 0, medium: 1, low: 2 }
                      return order[a.severity] - order[b.severity]
                    })
                    .map((w, i) => (
                      <WeaknessCard key={i} weakness={w} />
                    ))}
                </div>
              </div>
            )}

            {analysis.weaknesses.length > 0 && <Divider />}

            {/* Improvements */}
            {analysis.improvements.length > 0 && (
              <div>
                <SectionLabel>Specific Improvements</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {analysis.improvements.map((imp, i) => (
                    <ImprovementCard key={i} improvement={imp} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Footer note */}
            <div style={{ marginTop: 48, textAlign: 'center' }}>
              <p style={{
                fontFamily: FONT_SERIF,
                fontSize: 13,
                fontStyle: 'italic',
                color: C.textMuted,
              }}>
                Analysis generated by Claude Opus 4.6 with adaptive thinking — tuned for the Prose buyer
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
