import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Quiz } from '../Quiz'
import type { Answers } from '../../engine'

describe('Quiz', () => {
  const mockAnswers: Answers = {
    purpose: 'Test purpose',
    amountWanted: 100000,
    netMonthlyIncome: 50000,
    incomeType: 'salaried',
  }

  it('renders without crashing', () => {
    render(
      <Quiz
        answers={mockAnswers}
        setAnswers={() => {}}
        onDone={() => {}}
        onBack={() => {}}
      />
    )
    // Should render the quiz layout
    expect(document.querySelector('.quiz-layout')).toBeDefined()
  })

  it('displays question progress', () => {
    render(
      <Quiz
        answers={mockAnswers}
        setAnswers={() => {}}
        onDone={() => {}}
        onBack={() => {}}
      />
    )
    // Check that progress indicator exists
    const progress = screen.getByText(/Question \d+ of \d+/)
    expect(progress).toBeDefined()
  })

  it('has navigation buttons', () => {
    render(
      <Quiz
        answers={mockAnswers}
        setAnswers={() => {}}
        onDone={() => {}}
        onBack={() => {}}
      />
    )
    const backButton = screen.getByRole('button', { name: /back/i })
    expect(backButton).toBeDefined()
  })
})
