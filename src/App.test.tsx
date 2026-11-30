import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import App from './App'

describe('App', () => {
  it('renders without crashing', () => {
    const { container } = render(<App />)
    expect(container).toBeDefined()
  })

  it('renders the main application', () => {
    const { container } = render(<App />)
    // Check that something is rendered
    expect(container.firstChild).toBeDefined()
  })
})
