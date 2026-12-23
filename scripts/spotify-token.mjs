#!/usr/bin/env node
// Gets a new Spotify refresh token for the tunes page and saves it in .env.
// Spotify refresh tokens expire 6 months after authorization. See CLAUDE.md.
//
//   node --env-file=.env scripts/spotify-token.mjs
//
// Needs SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env. No dependencies.

import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const envFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '.env')
const redirectUri = 'http://127.0.0.1:8888/callback'
const scope = 'user-read-recently-played user-top-read'
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env

if (!id || !secret) {
  console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env first.')
  process.exit(1)
}

const state = crypto.randomBytes(16).toString('hex')
const authorizeUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  client_id: id, response_type: 'code', redirect_uri: redirectUri, scope, state,
})}`

async function getRefreshToken(code) {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(`${response.status} ${data.error} ${data.error_description || ''}`)
  return data.refresh_token
}

function saveToken(token) {
  const lines = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8').trimEnd().split('\n') : []
  const kept = lines.filter((line) => !line.startsWith('SPOTIFY_REFRESH_TOKEN='))
  fs.writeFileSync(envFile, [...kept, `SPOTIFY_REFRESH_TOKEN=${token}`, ''].join('\n'))
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri)
  if (url.pathname !== '/callback') return res.writeHead(404).end()
  if (url.searchParams.get('state') !== state) return res.writeHead(400).end('Wrong state. Use the link in the terminal.')

  let message = 'Refresh token saved in .env. You can close this tab.'
  try {
    const code = url.searchParams.get('code')
    if (!code) throw new Error(url.searchParams.get('error') || 'no code')
    saveToken(await getRefreshToken(code))
    console.log('SPOTIFY_REFRESH_TOKEN is saved in .env. Copy it to Vercel, then redeploy.')
  } catch (error) {
    message = 'Spotify authorization failed. See the terminal.'
    console.error(`Failed: ${error.message}`)
    process.exitCode = 1
  }
  res.writeHead(200, { 'Content-Type': 'text/plain', Connection: 'close' }).end(message)
  server.close()
})

server.listen(8888, '127.0.0.1', () => console.log(`Open this link and approve access:\n\n${authorizeUrl}\n`))
