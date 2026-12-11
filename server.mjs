import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 4173)
const HOST = process.env.HOST || '0.0.0.0'

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
}

const server = http.createServer((req, res) => {
  const urlPath = new URL(req.url || '/', `http://127.0.0.1:${PORT}`).pathname
  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')

  try {
    const candidate = path.resolve(__dirname, relPath)
    if (!candidate.startsWith(__dirname + path.sep) && candidate !== __dirname) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Forbidden')
      return
    }

    if (!fs.existsSync(candidate) || fs.statSync(candidate).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not found')
      return
    }

    const ext = path.extname(candidate).toLowerCase()
    const contentType = MIME_TYPES[ext]
    if (!contentType) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Not found')
      return
    }

    const headers = { 'Content-Type': contentType }
    if (relPath.startsWith('assets/') || relPath.startsWith('assets\\')) {
      headers['Cache-Control'] = 'public, max-age=3600'
    }

    res.writeHead(200, headers)
    res.end(fs.readFileSync(candidate))
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(err instanceof Error ? err.message : String(err))
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Max Verstappen bio page listening at http://127.0.0.1:${PORT}/ (host ${HOST})`)
})
