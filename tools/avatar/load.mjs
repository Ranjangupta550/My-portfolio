/* Reads the MakeHuman base mesh (CC0) and shapes it into a young man. */
import fs from 'node:fs'
export function load(dir, mix = { 'caucasian-male-young': 0.55, 'asian-male-young': 0.3, 'african-male-young': 0.15 }) {
  const v = []
  const groups = {}
  let g = ''
  for (const line of fs.readFileSync(`${dir}/base.obj`, 'utf8').split('\n')) {
    const p = line.trim().split(/\s+/)
    if (p[0] === 'v') v.push([+p[1], +p[2], +p[3]])
    if (p[0] === 'g') groups[(g = p[1])] ??= []
    if (p[0] === 'f') groups[g].push(p.slice(1).map((s) => parseInt(s) - 1))
  }
  const add = (name, k) => {
    for (const line of fs.readFileSync(`${dir}/${name}.target`, 'utf8').split('\n')) {
      const p = line.trim().split(/\s+/)
      if (p.length !== 4 || p[0][0] === '#') continue
      for (let a = 0; a < 3; a++) v[+p[0]][a] += +p[a + 1] * k
    }
  }
  add('universal-male-young-averagemuscle-averageweight', 1)
  for (const [n, k] of Object.entries(mix)) add(n, k)
  return { v, groups }
}
