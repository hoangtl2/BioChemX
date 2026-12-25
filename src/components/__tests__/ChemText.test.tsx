import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ChemText } from '../ChemText'

it('renders standalone and delimited mhchem alongside inline and display math', () => {
  const { container } = render(<ChemText text={'\\ce{H2SO4} $\\ce{H2O}$ $K_c$\n\n$$x^2$$'} />)
  expect(container.querySelectorAll('p')).toHaveLength(2)
  expect(container.querySelectorAll('.katex')).toHaveLength(4)
  expect(container.querySelector('annotation')?.textContent).toBe('\\ce{H2SO4}')
  expect(container.querySelector('.katex-display')).toBeTruthy()
})

it('keeps paragraphs around a semantic table with scientific cells', () => {
  const { container, getByRole } = render(<ChemText text={
    'Đề bài\n| Chất | $K_a$ |\n| --- | ---: |\n| \\ce{H2O} | 1 |\nKết luận'
  } />)
  const table = getByRole('table')
  expect(table.querySelectorAll('thead th')).toHaveLength(2)
  expect(table.querySelectorAll('tbody td')).toHaveLength(2)
  expect(table.querySelectorAll('.katex')).toHaveLength(2)
  expect(container.querySelectorAll('p')).toHaveLength(2)
})

it('falls back to escaped source and continues rendering valid formulas', () => {
  const { container } = render(<ChemText text={'$\\badcommand{<img>}$ $x$'} />)
  expect(container.textContent).toContain('$\\badcommand{<img>}$')
  expect(container.querySelector('img')).toBeNull()
  expect(container.querySelector('.katex')).toBeTruthy()
})
