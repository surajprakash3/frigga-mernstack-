import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import HealthBadge from '../components/phase5/HealthBadge'

describe('HealthBadge', () => {
  test('renders a health status with normalized class', () => {
    render(<HealthBadge health="Healthy" />)
    expect(screen.getByText('Healthy').className).toContain('health-healthy')
  })

  test('uses the unknown status fallback', () => {
    render(<HealthBadge />)
    expect(screen.getByText('Unknown').className).toContain('health-unknown')
  })
})
