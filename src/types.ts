export interface ScoreMetric {
  score: number
  rationale: string
}

export type TriggerStrength = 'none' | 'weak' | 'moderate' | 'strong'

export interface TriggerAnalysis {
  name: string
  present: boolean
  strength: TriggerStrength
  evidence: string | null
}

export type Severity = 'high' | 'medium' | 'low'

export interface Weakness {
  issue: string
  severity: Severity
  explanation: string
}

export interface Improvement {
  focus: string
  original: string | null
  suggestion: string
  impact: string
}

export interface AnalysisResult {
  scores: {
    emotionalResonance: ScoreMetric
    clarity: ScoreMetric
    specificity: ScoreMetric
    urgency: ScoreMetric
  }
  triggers: TriggerAnalysis[]
  weaknesses: Weakness[]
  improvements: Improvement[]
  overallScore: number
  overallAssessment: string
  topStrength: string
  topWeakness: string
}
