// Fails when the built game grows past its budget. Run `npm run build` first.
import { readdirSync, statSync } from 'node:fs'
const LIMIT = 1024 * 1024
const total = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).reduce((t, f) => t + statSync(`${f.parentPath}/${f.name}`).size, 0)
console.log(`${Math.round(total / 1024)} KB of ${LIMIT / 1024} KB`)
if (total > LIMIT) process.exit(1)
