import type { ReactNode } from 'react'
import katex from 'katex'
import 'katex/contrib/mhchem'
import './science.css'

function formulaEnd(text: string, start: number) {
  let depth = 1
  for (let i = start + 4; i < text.length; i++) {
    if (text[i] === '\\') i++
    else if (text[i] === '{') depth++
    else if (text[i] === '}' && --depth === 0) return i + 1
  }
  return text.length
}

export function renderChemInline(text: string) {
  const nodes: ReactNode[] = []
  const tokens = /\$\$[\s\S]+?\$\$|\$[^$\n]+\$|\\ce\{/g
  let cursor = 0
  for (let match; (match = tokens.exec(text));) {
    const start = match.index
    nodes.push(text.slice(cursor, start))
    const delimiter = match[0].startsWith('$$') ? 2 : match[0][0] === '$' ? 1 : 0
    if (!delimiter) tokens.lastIndex = formulaEnd(text, start)
    cursor = tokens.lastIndex
    const raw = text.slice(start, cursor)
    try {
      const html = katex.renderToString(raw.slice(delimiter, raw.length - delimiter), {
        displayMode: delimiter === 2, throwOnError: true, trust: false,
      })
      nodes.push(<span key={start} dangerouslySetInnerHTML={{ __html: html }} />)
    } catch {
      nodes.push(raw)
    }
  }
  return [...nodes, text.slice(cursor)]
}

const cells = (row: string) => row.trim().slice(1, -1).split('|').map(cell => cell.trim())
const isRow = (line: string) => /^\s*\|.*\|\s*$/.test(line)

export function ChemText({ text }: { text: string }) {
  const lines = text.split(/\r?\n/)
  const blocks: ReactNode[] = []
  let paragraph: string[] = []
  function flush() {
    if (paragraph.length) blocks.push(<p key={blocks.length}>{renderChemInline(paragraph.join('\n'))}</p>)
    paragraph = []
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim()) {
      flush()
    } else if (isRow(line) && isRow(lines[i + 1]) &&
      cells(lines[i + 1]).every(cell => /^:?-{3,}:?$/.test(cell))) {
      flush()
      i++
      const rows: string[][] = []
      while (isRow(lines[i + 1])) rows.push(cells(lines[++i]))
      blocks.push(<div className="science-table" key={blocks.length} tabIndex={0}>
        <table>
          <thead><tr>{cells(line).map((cell, j) => <th scope="col" key={j}>{renderChemInline(cell)}</th>)}</tr></thead>
          <tbody>{rows.map((row, j) => <tr key={j}>
            {row.map((cell, k) => <td key={k}>{renderChemInline(cell)}</td>)}
          </tr>)}</tbody>
        </table>
      </div>)
    } else paragraph.push(line)
  }
  flush()
  return <div className="chem-text">{blocks}</div>
}
