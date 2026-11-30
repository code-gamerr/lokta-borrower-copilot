import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Landing } from '../Landing'

describe('Landing', () => {
  it('renders the main heading', () => {
    render(<Landing onGetStarted={() => {}} />)
    expect(screen.getByText(/Know your number/i)).toBeDefined()
  })

  it('renders get started buttons', () => {
    render(<Landing onGetStarted={() => {}} />)
    const buttons = screen.getAllByRole('button', { name: /get started/i })
    expect(buttons.length).toBeGreaterThan(0)
  })

  it('displays key features or value propositions', () => {
    render(<Landing onGetStarted={() => {}} />)
    // Check that the component renders without errors
    // Landing should have some descriptive text about the service
    expect(screen.getByText(/Policy · ML · grounded AI/i)).toBeDefined()
  })
})
