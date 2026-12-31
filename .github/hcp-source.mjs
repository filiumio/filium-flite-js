// HCP source boundary. Inspect indexed objects without executing project code,
// consulting diff drivers, following symlinks or printing source lines.
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'

function git(args, input) {
  const {status, stdout, error} = spawnSync('git', args, {input, maxBuffer: 128 << 20})
  if (error || status !== 0) throw Error('Cannot inspect Git index')
  return stdout
}

// Skip prose and archived review outputs. Manifests, code, workflows, scripts,
// test fixtures, lockfiles and executable agent skills remain in scope.
function prose(path) {
  if (/(^|\/)(package(-lock)?|composer|deno|tsconfig|global|project|manifest)\.json$/i.test(path)) return false
  return (/\.(md|rst|adoc)$/i.test(path) && !/(^|\/)SKILL\.md$/i.test(path)) ||
    /^(docs\/(reviews|reports|findings)\/|evidence\/).*\.(log|patch|txt|jsonl?|snapshot|analysis\.ya?ml)$/i.test(path)
}

function* blobs(entries) {
  for (let i=0; i<entries.length; i+=128) {
    const batch = entries.slice(i, i+128)
    const raw = git(['cat-file','--batch'], batch.map(e => e.id+'\n').join(''))
    let at = 0
    for (const {id,path} of batch) {
      const end = raw.indexOf(10, at)
      const [oid,type,len] = raw.toString('ascii',at,end).split(' ')
      if (id !== oid || type !== 'blob' || !/^\d+$/.test(len)) throw Error('Invalid indexed object')
      at = end+1+Number(len)
      if (raw[at] !== 10) throw Error('Truncated indexed object')
      const data = raw.subarray(end+1,at)
      at++
      const bom = data.length >= 2 && data.readUInt16LE()
      if (bom === 0xfeff || bom === 0xfffe) {
        yield [path, new TextDecoder(bom === 0xfeff ? 'utf-16le' : 'utf-16be').decode(data)]
      } else if (!data.includes(0)) yield [path, data.toString('utf8')]
    }
  }
}

export function scan(names) {
  if (!names.length || !names.every(n => /^[a-z][a-z0-9]*$/.test(n)))
    throw Error('Pass forbidden namespaces as lower-case words')
  if (git(['rev-parse','--show-prefix']).toString().trim()) throw Error('Run at the Git root')
  const rows = git(['ls-files','--stage','-z']).toString().split('\0').filter(Boolean)
  if (!rows.length) throw Error('Empty Git index')
  const token = new RegExp('(?:^|[^a-z0-9])(' + names.join('|') + ')(?=$|[^a-z])', 'i')
  const findings = []
  function check(file, line, text) {
    const match = token.exec(text.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2'))
    if (match) findings.push({file, line, namespace: match[1].toLowerCase()})
  }
  const entries = []
  for (const row of rows) {
    const tab = row.indexOf('\t')
    const [mode,id,stage] = row.slice(0,tab).split(' ')
    const path = row.slice(tab+1)
    if (stage !== '0') throw Error('Unmerged index')
    if (prose(path) && mode === '100644') continue
    check(path,0,path)
    if (mode !== '160000') entries.push({path,id})
  }
  const invocation = 'run: node .github/hcp-source.mjs ' + names.join(' ')
  const prefilter = new RegExp(names.join('|'), 'i')
  for (const [file, text] of blobs(entries)) {
    if (!prefilter.test(text)) continue
    const lines = text.split(/\r?\n/)
    for (const [i,line] of lines.entries()) {
      if (!prefilter.test(line)) continue
      if (file === '.github/workflows/consumer-independence.yml' && line.trim() === invocation) continue
      if (/^\s*\/\/(!|\/)?\s/.test(line) && /\.rs$/.test(file)) continue
      if (/^\s*#\s/.test(line) && /\.toml$/.test(file)) continue
      check(file,i+1,line)
    }
  }
  return {files: rows.length, findings}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {files, findings} = scan(process.argv.slice(2))
  for (const {file,line,namespace} of findings.slice(0,40))
    console.error('%s:%d forbidden namespace %s', JSON.stringify(file), line, namespace)
  console.log('%d tracked paths, %d boundary findings (line 0 indicates a path)',files,findings.length)
  if (findings.length) process.exitCode = 1
}
