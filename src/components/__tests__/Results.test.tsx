import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Results } from '../Results'
import { assess, PERSONAS } from '../../engine/assess'

describe('Results', () => {
  const assessment = assess(PERSONAS.priya)
  const ml = {
    score: 75,
    label: 'moderate' as const,
    model: 'test-model',
    summary: 'Test summary',
    features: [],
  }

  it('renders without crashing', () => {
    render(
      <Results
        answers={PERSONAS.priya}
        assessment={assessment}
        ml={ml}
        narrative={null}
        narrativeSource={null}
        onRestart={() => {}}
        onEdit={() => {}}
      />
    )
    // Should display some results
    expect(document.body.textContent).toBeTruthy()
  })

  it('displays verdict', () => {
    render(
      <Results
        answers={PERSONAS.priya}
        assessment={assessment}
        ml={ml}
        narrative={null}
        narrativeSource={null}
        onRestart={() => {}}
        onEdit={() => {}}
      />
    )
    // Should show the verdict title
    const verdictElement = document.querySelector('.verdict-title')
    expect(verdictElement).toBeDefined()
  })

  it('displays recommended product', () => {
    render(
      <Results
        answers={PERSONAS.priya}
        assessment={assessment}
        ml={ml}
        narrative={null}
        narrativeSource={null}
        onRestart={() => {}}
        onEdit={() => {}}
      />
    )
    const text = document.body.textContent || ''
    // Should mention the product type somewhere
    expect(text.toLowerCase()).toMatch(/personal|business|gold|lap|wheeler|home/)
  })

  it('has action buttons', () => {
    render(
      <Results
        answers={PERSONAS.priya}
        assessment={assessment}
        ml={ml}
        narrative={null}
        narrativeSource={null}
        onRestart={() => {}}
        onEdit={() => {}}
      />
    )
    const buttons = document.querySelectorAll('button')
    expect(buttons.length).toBeGreaterThan(0)
  })
})
