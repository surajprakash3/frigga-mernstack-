import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import StatusBadge from '../components/common/StatusBadge'

describe('StatusBadge', () => {
  test('renders a resource status', () => {
    render(<StatusBadge status="Running" />)
    expect(screen.getByText('Running')).toBeInTheDocument()
  })

  test('renders a fallback for missing status', () => {
    render(<StatusBadge />)
    expect(screen.getByText('Unknown')).toBeInTheDocument()
  })
})
