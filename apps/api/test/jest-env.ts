import { readFileSync } from 'fs'
import { resolve } from 'path'

function loadEnvFile(path: string): void {
  try {
    const content = readFileSync(path, 'utf-8')
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq < 0) continue
      const key = trimmed.slice(0, eq).trim()
      const value = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '')
      if (!(key in process.env)) process.env[key] = value
    }
  } catch {
    // no .env.test, use defaults below
  }
}

loadEnvFile(resolve(__dirname, '.env.test'))

process.env.NODE_ENV = process.env.NODE_ENV ?? 'test'
process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://finex:finex_test_pass@127.0.0.1:5432/finex_test'
process.env.JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET ?? 'test_access_secret_with_at_least_32_characters_xxxxxxxx'
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ?? 'test_refresh_secret_with_at_least_32_characters_yyyyyyy'
process.env.JWT_ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN ?? '15m'
process.env.JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN ?? '7d'
process.env.ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173'
process.env.UPLOAD_DEST = process.env.UPLOAD_DEST ?? './uploads-test'
process.env.MAX_FILE_SIZE_MB = process.env.MAX_FILE_SIZE_MB ?? '10'
process.env.THROTTLE_TTL = process.env.THROTTLE_TTL ?? '60000'
process.env.THROTTLE_LIMIT = process.env.THROTTLE_LIMIT ?? '1000'
process.env.AUTH_THROTTLE_TTL = process.env.AUTH_THROTTLE_TTL ?? '900000'
process.env.AUTH_THROTTLE_LIMIT = process.env.AUTH_THROTTLE_LIMIT ?? '1000'
