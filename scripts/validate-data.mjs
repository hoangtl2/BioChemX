import { readFileSync, realpathSync, statSync, readdirSync } from 'node:fs'
import { resolve, sep } from 'node:path'

const root = resolve('public/data')
const folders = { bossExams: 'boss-exams', detectivePacks: 'detective', impostorPacks: 'impostor' }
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

function pack(data, entry, subject, kind) {
  check(data.id === entry.id && data.subject === subject, 'id hoặc subject không khớp manifest')
  check(text(data.title) && Array.isArray(data.topicTags) && data.topicTags.every(text)
    && text(data.updatedAt) && Number.isFinite(Date.parse(data.updatedAt)), 'Kiểm tra title, topicTags, updatedAt')
  images(data, subject)
  if (kind !== 'bossExams') {
    check(entries(data.cases, 'cases').length, 'Thiếu hồ sơ')
    return
  }
  const remaining = new Set(entries(data.questions, 'questions').map(q => q.id))
  check(remaining.size, 'Thiếu câu hỏi')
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
    for (const [kind, folder] of Object.entries(folders)) {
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
