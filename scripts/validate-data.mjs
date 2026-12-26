import { readFileSync, realpathSync, statSync, readdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'

const root = resolve('public/data')
const folders = { bossExams: 'boss-exams', detectivePacks: 'detective', impostorPacks: 'impostor' }
const optionalFolders = { dominoPacks: 'domino', memoryPacks: 'memory', electrochemPacks: 'electrochem', equilibriumPacks: 'equilibrium' }
const expected = new Map([['chem', 'active'], ['bio', 'coming_soon']])
const text = value => typeof value === 'string' && value.trim() !== ''
const identifier = value => text(value) && /^[\w-]+$/.test(value)
const errors = []

function check(condition, message) {
  if (!condition) throw new Error(message)
}

function file(path, directory) {
  const full = realpathSync(resolve(root, path))
  check(full.startsWith(resolve(root, directory) + sep) && statSync(full).isFile(), 'Đường dẫn không hợp lệ: ' + path)
  return full
}

function validate(path, inspect) {
  try {
    const data = JSON.parse(readFileSync(file(path, '.'), 'utf8'))
    check(data?.schemaVersion === 1, 'Cần schemaVersion = 1')
    inspect(data)
  } catch (error) {
    errors.push(path + ': ' + error.message)
  }
}

function entries(list, key) {
  check(Array.isArray(list), key + ' phải là mảng')
  const ids = new Set()
  for (const entry of list) {
    check(identifier(entry?.id) && !ids.has(entry.id), key + ': id thiếu, sai hoặc trùng: ' + entry?.id)
    ids.add(entry.id)
  }
  return list
}

function images(value, subject) {
  if (!value || typeof value !== 'object') return
  for (const [key, child] of Object.entries(value)) {
    if (key !== 'images' && key !== 'image') {
      images(child, subject)
      continue
    }
    const paths = key === 'images' ? child : [child]
    check(Array.isArray(paths), 'images phải là mảng')
    for (const path of paths) {
      check(text(path) && /^images\/(?:[\w-]+\/)*[\w.-]+\.(svg|webp|png)$/i.test(path), 'Đường dẫn ảnh sai: ' + path)
      file(subject + '/' + path, subject + '/images')
    }
  }
}

function memory(data) {
  check(entries(data.decks, 'decks').length, 'Thiếu bộ thẻ')
  for (const deck of data.decks) {
    check(text(deck.title) && text(deck.topic) && [60, 90].includes(deck.timeLimitSec), deck.id + ': sai thông tin bộ thẻ')
    check(entries(deck.pairs, 'pairs').length >= 6, deck.id + ': cần ít nhất 6 cặp')
    for (const { id, left, right, fact } of deck.pairs) {
      check(text(fact) && [left, right].every(face => text(face?.text)
        && (face.subtext === undefined || text(face.subtext))), id + ': thiếu nội dung thẻ')
      const color = right.colorHex
      check(color === undefined || (text(color) && /^#[0-9a-f]{6}$/i.test(color)), id + ': sai mã màu')
    }
  }
}

function domino(data) {
  for (const chain of entries(data.chains, 'chains')) {
    const { id, steps, startSpecies, targetSpecies } = chain
    check([chain.title, startSpecies, targetSpecies].every(text) && Array.isArray(steps) && steps.length, id + ': thiếu dữ kiện')
    const cards = entries(chain.cards, 'cards')
    for (const card of cards) {
      check(text(card.label) && text(card.formula) && typeof card.isTrap === 'boolean'
        && (!card.isTrap || text(card.trapSideProduct)), id + ': thẻ sai hoặc thiếu giải thích ' + card.id)
    }
    const traps = cards.filter(c => c.isTrap).map(c => c.id)
    let previous = startSpecies
    for (const step of steps) {
      check(step.fromSpecies === previous && text(step.toSpecies) && text(step.explanation), id + ': đứt chuỗi hoặc thiếu giải thích')
      check(cards.some(c => !c.isTrap && c.id === step.correctCardId), id + ': sai thẻ đáp án')
      const choices = step.trapIds === undefined ? traps : step.trapIds
      check(Array.isArray(choices) && choices.length && choices.every(t => traps.includes(t))
        && new Set(choices).size === choices.length, id + ': sai thẻ bẫy')
      previous = step.toSpecies
    }
    check(previous === targetSpecies, id + ': sai chất đích')
  }
  check(data.chains.length, 'Thiếu chuỗi')
}

function electrochem(data) {
  const table = new Map()
  for (const { couple, e0 } of data.standardPotentials) {
    check(text(couple) && !table.has(couple) && Number.isFinite(e0), 'Sai bảng thế điện cực')
    table.set(couple, e0)
  }
  check(table.size && entries(data.cases, 'cases').length, 'Thiếu dữ liệu điện hóa')
  for (const c of data.cases) {
    check([c.title, c.prompt, c.explanation].every(text), c.id + ': thiếu nội dung')
    if (c.mode === 'galvani') {
      const pairs = entries(c.couples, c.id)
      check(pairs.length >= 2 && pairs.length <= 4 && pairs.every(p =>
        text(p.metal) && Number.isFinite(p.e0) && table.get(p.couple) === p.e0), c.id + ': sai cặp điện cực')
      const a = pairs.find(p => p.id === c.targetAnodeId)
      const b = pairs.find(p => p.id === c.targetCathodeId)
      const potentials = pairs.map(p => p.e0)
      check(a && b && a.e0 < b.e0 && a.e0 === Math.min(...potentials) && b.e0 === Math.max(...potentials)
        && Number.isFinite(c.targetVoltage) && Math.abs(b.e0 - a.e0 - c.targetVoltage) <= .005000000001,
      c.id + ': sai điện cực hoặc E°pin')
      check(c.targetElectronDir === 'left_to_right' && text(c.saltBridge?.cation) && text(c.saltBridge?.anion),
        c.id + ': sai chiều electron hoặc cầu muối')
      continue
    }
    check(c.mode === 'electrolysis' && text(c.electrolyte) && ['inert','active_cu','active_ag'].includes(c.electrodeType),
      c.id + ': sai loại bình')
    const water = '\\ce{H2O}'
    const activeAnodes = { active_cu: '\\ce{Cu (anode tan)}', active_ag: '\\ce{Ag (anode tan)}' }
    const activeSpecies = activeAnodes[c.electrodeType]
    const priorities = {
      cathode: ['\\ce{Ag+}', '\\ce{Cu^2+}', water],
      anode: [activeAnodes.active_cu, activeAnodes.active_ag, '\\ce{I-}', '\\ce{Br-}', '\\ce{Cl-}', water],
    }
    for (const side of ['anode', 'cathode']) {
      const choices = c[side + 'Candidates']
      const order = c[side + 'Order']
      const isActive = side === 'anode' && Boolean(activeSpecies)
      check(Array.isArray(choices) && choices.every(text) && new Set(choices).size === choices.length
        && choices.includes(isActive ? activeSpecies : water)
        && Object.values(activeAnodes).every(sp => choices.includes(sp) === (isActive && sp === activeSpecies)),
        c.id + ': sai lựa chọn ' + side)
      const expected = priorities[side].filter(x => choices.includes(x))
      check(Array.isArray(order) && order.length === expected.length && expected.every((x,i) => order[i] === x),
        c.id + ': sai thứ tự ' + side)
    }
    const q = c.productQuestion
    check(text(q?.prompt) && Array.isArray(q.options) && q.options.length >= 2 && q.options.every(text)
      && Number.isInteger(q.correctIndex) && text(q.options[q.correctIndex]), c.id + ': sai câu hỏi sản phẩm')
  }
}

function equilibrium(data) {
  check(entries(data.systems, 'systems').length, 'Thiếu hệ cân bằng')
  for (const s of data.systems) {
    check(text(s.title) && text(s.equation) && /^\\ce\{.+<=>.+\}$/.test(s.equation)
      && text(s.deltaH) && ['exothermic', 'endothermic'].includes(s.enthalpyType)
      && Number.isFinite(s.deltaNGas), s.id + ': sai dữ liệu cân bằng')
    check(s.timePerTurnSec === 6 && s.lives === 3 && entries(s.turns, s.id).length === 12,
      s.id + ': cần 12 lượt, 6 giây mỗi lượt và 3 mạng')
    for (const t of s.turns) {
      check(text(t.stimulus) && text(t.explanation) && ['forward', 'backward', 'none'].includes(t.direction),
        s.id + '/' + t.id + ': sai tác động hoặc đáp án')
    }
  }
}

function pack(data, entry, subject, kind) {
  check(data.id === entry.id && data.subject === subject, 'id hoặc subject không khớp manifest')
  check(text(data.title) && Array.isArray(data.topicTags) && data.topicTags.every(text)
    && text(data.updatedAt) && Number.isFinite(Date.parse(data.updatedAt)), 'Kiểm tra title, topicTags, updatedAt')
  if (entry.itemCount !== undefined) {
    const field = { bossExams: 'questions', dominoPacks: 'chains', memoryPacks: 'decks', equilibriumPacks: 'systems' }[kind] ?? 'cases'
    check(Number.isInteger(entry.itemCount) && entry.itemCount > 0, 'itemCount phải là số nguyên dương')
    check(entry.itemCount === data[field]?.length, 'itemCount không khớp số phần tử trong ' + field)
  }
  images(data, subject)
  if (kind === 'equilibriumPacks') return equilibrium(data)
  if (kind === 'electrochemPacks') return electrochem(data)
  if (kind === 'memoryPacks') return memory(data)
  if (kind === 'dominoPacks') return domino(data)
  if (kind in optionalFolders) return
  if (kind !== 'bossExams') {
    check(entries(data.cases, 'cases').length, 'Thiếu hồ sơ')
    if (kind === 'detectivePacks') {
      const catalog = new Set(entries(data.reagentCatalog, 'reagentCatalog').map(r => r.id))
      check(catalog.size, 'Thiếu thuốc thử')
      for (const c of data.cases) {
        const keys = Object.keys(c.reagents ?? {})
        check(keys.length === catalog.size && keys.every(id => catalog.has(id)), c.id + ': sai danh sách thuốc thử')
        check(entries(c.candidateChoices, 'candidateChoices').some(x => x.id === c.correctChoiceId), c.id + ': sai đáp án')
      }
    } else {
      for (const c of data.cases) {
        const steps = entries(c.steps, 'steps')
        check(steps.some(s => s.isImpostor === true), c.id + ': thiếu bước sai')
        for (const step of steps.filter(s => s.isImpostor)) {
          check(Array.isArray(step.fixOptions) && step.fixOptions.length === 3 && step.fixOptions.every(text)
            && Number.isInteger(step.correctFixIndex) && step.correctFixIndex >= 0
            && step.correctFixIndex < step.fixOptions.length, c.id + '/' + step.id + ': sai correctFixIndex hoặc fixOptions')
        }
      }
    }
    return
  }
  const { part1, part2, part3, part2Curve } = data.scoring ?? {}
  const positive = n => Number.isFinite(n) && n > 0
  check([part1, part2, part3].every(positive) && Array.isArray(part2Curve) && part2Curve.length === 4
    && part2Curve.every((n, i) => positive(n) && (i === 0 || n > part2Curve[i - 1]))
    && part2Curve[3] === 1, 'Sai trọng số scoring hoặc part2Curve')
  const remaining = new Set(entries(data.questions, 'questions').map(q => q.id))
  check(remaining.size, 'Thiếu câu hỏi')
  for (const q of data.questions) {
    check(['mcq', 'true_false', 'short_answer'][q.part - 1] === q.type && [1, 2, 3].includes(q.part), q.id + ': sai loại câu')
    if (q.part === 1) {
      check(Array.isArray(q.options) && q.options.length === 4 && q.options.every(text)
        && Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 4, q.id + ': sai options hoặc correctIndex')
    } else if (q.part === 2) {
      check(Array.isArray(q.statements) && q.statements.length === 4
        && q.statements.every((s, i) => s.label === 'abcd'[i] && text(s.text) && typeof s.isTrue === 'boolean'), q.id + ': sai statements')
    } else {
      check(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length && q.acceptedAnswers.every(text), q.id + ': thiếu đáp án')
    }
  }
  for (const boss of entries(data.bosses, 'bosses')) {
    check(Array.isArray(boss.questionIds) && boss.questionIds.length, boss.id + ': thiếu questionIds')
    for (const id of boss.questionIds) check(remaining.delete(id), 'Câu hỏi không tồn tại hoặc trùng: ' + id)
  }
  check(!remaining.size, 'Câu hỏi chưa gán Boss: ' + [...remaining].join(', '))
}

validate('subjects.json', data => {
  const list = entries(data.subjects, 'subjects')
  for (const s of list) {
    check(expected.has(s.id) && s.status === expected.get(s.id) && text(s.name) && text(s.shortLabel), 'Sai thông tin môn: ' + s.id)
  }
  check(list.length === expected.size, 'Thiếu môn học')
})
for (const dir of readdirSync(root, { withFileTypes: true })) {
  if (dir.isDirectory() && !expected.has(dir.name)) errors.push('Môn chưa đăng ký: ' + dir.name)
}
for (const subject of expected.keys()) {
  validate(subject + '/manifest.json', manifest => {
    check(manifest.subject === subject, 'Sai subject')
    for (const [kind, folder] of Object.entries({ ...folders, ...optionalFolders })) {
      if (kind in optionalFolders && !(kind in manifest)) continue
      for (const entry of entries(manifest[kind], kind)) {
        check(text(entry.title), entry.id + ': thiếu title')
        const path = folder + '/' + entry.id + '.json'
        for (const key of ['path', 'file']) {
          if (key in entry) check(entry[key] === path, 'Đường dẫn phải là ' + path)
        }
        validate(subject + '/' + path, data => pack(data, entry, subject, kind))
      }
    }
  })
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else console.log('Dữ liệu BioChemx hợp lệ.')
