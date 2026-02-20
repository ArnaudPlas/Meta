import express from 'express'
import cors from 'cors'
import Anthropic from '@anthropic-ai/sdk'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
app.use(express.json())
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }))

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are an elite ad performance analyst specializing in premium women's haircare. You've spent years studying consumer psychology for beauty brands and know exactly what compels women aged 25–45 to convert.

TARGET CUSTOMER — the Prose Hair buyer:
- Has tried 5–15+ products that promised results but underdelivered
- Hair is a source of frustration and sometimes embarrassment
- Craves a solution that actually "gets" her specific hair — not a generic formula
- Skeptical of miracle claims but starves for credible, specific promises
- Values quality, natural ingredients, and science-backed personalization
- Willing to spend more IF she believes it'll finally work for HER hair
- Common pain points: chronic frizz, damage from color/heat, thinning, dryness, scalp issues, wasted money on ineffective products

PROSE BRAND VALUES: radical personalization, botanicals + science, no harsh sulfates/silicones, custom-blended in small batches, results you can see and feel.

SCORING DIMENSIONS:
— Emotional Resonance (0–10): Does it tap into her frustration, longing, or transformation desire? Does she feel seen?
— Clarity (0–10): Is the core promise immediately obvious? Can she explain the offer in one sentence after reading?
— Specificity (0–10): Are claims concrete and credible? (specific ingredients, percentages, timeframes, real personalization proof)
— Urgency (0–10): Is there a compelling reason to act TODAY vs. bookmarking and forgetting?

PSYCHOLOGICAL TRIGGERS to detect:
- Social Proof: real numbers, testimonials, community, ratings
- Pain Points: direct naming of struggles she knows intimately
- Transformation: vivid before→after, concrete results narrative
- Personalization: "made for YOUR hair" framing, custom language
- Authority: dermatologist-approved, clinical studies, chemist-formulated
- Exclusivity: custom, limited, not sold in stores, made-to-order
- Loss Aversion: cost of bad products, time wasted, what's at stake
- Identity Alignment: who she's becoming, how she deserves to feel

Be precise, brutally honest, and highly actionable. Think like a conversion rate optimizer who loves great copy.

Return ONLY valid JSON — no markdown fences, no explanation text — matching this exact schema:
{
  "scores": {
    "emotionalResonance": { "score": <integer 0-10>, "rationale": "<2-3 specific sentences>" },
    "clarity": { "score": <integer 0-10>, "rationale": "<2-3 specific sentences>" },
    "specificity": { "score": <integer 0-10>, "rationale": "<2-3 specific sentences>" },
    "urgency": { "score": <integer 0-10>, "rationale": "<2-3 specific sentences>" }
  },
  "triggers": [
    { "name": "Social Proof", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote from copy or null>" },
    { "name": "Pain Points", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote or null>" },
    { "name": "Transformation", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote or null>" },
    { "name": "Personalization", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote or null>" },
    { "name": "Authority", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote or null>" },
    { "name": "Exclusivity", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote or null>" },
    { "name": "Loss Aversion", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote or null>" },
    { "name": "Identity Alignment", "present": <bool>, "strength": "<none|weak|moderate|strong>", "evidence": "<direct quote or null>" }
  ],
  "weaknesses": [
    { "issue": "<specific, named problem>", "severity": "<high|medium|low>", "explanation": "<why this hurts conversion for Prose's specific buyer>" }
  ],
  "improvements": [
    { "focus": "<short label for what's being improved>", "original": "<exact quote being replaced, or null if it's an addition>", "suggestion": "<specific rewritten text or addition>", "impact": "<expected improvement and why it works for this audience>" }
  ],
  "overallScore": <integer 0-100>,
  "overallAssessment": "<2–3 sentences on overall effectiveness for the Prose buyer>",
  "topStrength": "<the single most persuasive element in this copy>",
  "topWeakness": "<the single highest-priority gap to fix>"
}`

app.post('/api/analyze', async (req, res) => {
  const { headline, body } = req.body as { headline: string; body: string }

  if (!headline?.trim() || !body?.trim()) {
    res.status(400).json({ error: 'Both headline and body copy are required.' })
    return
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(500).json({ error: 'ANTHROPIC_API_KEY is not configured on the server.' })
    return
  }

  try {
    const stream = client.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 4096,
      thinking: { type: 'adaptive' },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Analyze this Prose Hair ad copy. The audience is women 25–45 who've struggled to find effective haircare solutions.

HEADLINE:
${headline.trim()}

BODY COPY:
${body.trim()}

Return ONLY the JSON object — no other text.`,
        },
      ],
    })

    const message = await stream.finalMessage()

    // Find the text block (skip thinking blocks)
    const textBlock = message.content.find((b) => b.type === 'text')
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text response received from Claude.')
    }

    let analysis: unknown
    try {
      // Try direct parse first
      analysis = JSON.parse(textBlock.text)
    } catch {
      // Extract JSON from response if wrapped in extra text
      const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('Could not parse JSON from Claude response.')
      }
    }

    res.json(analysis)
  } catch (error) {
    console.error('Analysis error:', error)
    const message = error instanceof Error ? error.message : 'Analysis failed.'
    res.status(500).json({ error: message })
  }
})

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', model: 'claude-opus-4-6' })
})

const PORT = parseInt(process.env.PORT ?? '3001', 10)
app.listen(PORT, () => {
  console.log(`\n  Prose Ad Analyzer API  →  http://localhost:${PORT}`)
  console.log(`  ANTHROPIC_API_KEY: ${process.env.ANTHROPIC_API_KEY ? '✓ set' : '✗ NOT SET — add to .env'}\n`)
})
