import { FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { login } from '@/services/auth.service'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { LogoIcon } from '@/components/layout/nav-icons'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const user = await login(email, password)
      const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
      const target = from ?? (user.role === 'CLIENT' ? '/portal' : '/dashboard')
      navigate(target, { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg =
          (err.response?.data as { message?: string } | undefined)?.message ?? 'Falha ao entrar'
        setError(typeof msg === 'string' ? msg : 'Falha ao entrar')
      } else {
        setError('Falha ao entrar')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-sidebar p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mb-3">
            <div className="scale-150">
              <LogoIcon />
            </div>
          </div>
          <h1 className="text-white text-xl font-semibold tracking-tight">Finex BPO</h1>
          <p className="text-white/40 text-xs mt-1 uppercase tracking-wider">Financeiro</p>
        </div>

        <div className="bg-surface rounded-card p-8 shadow-2xl">
          <h2 className="text-text-primary text-[18px] font-semibold mb-1">Entrar</h2>
          <p className="text-text-muted text-[13px] mb-6">Acesse sua conta BPO</p>

          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <Input
              label="E-mail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              autoComplete="email"
            />
            <Input
              label="Senha"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              autoComplete="current-password"
            />
            {error && (
              <div className="bg-danger-bg border border-danger/30 text-danger text-[12px] px-3 py-2 rounded-input">
                {error}
              </div>
            )}
            <Button type="submit" disabled={loading} className="h-10 justify-center mt-2">
              {loading ? 'Entrando…' : 'Entrar'}
            </Button>
            <Link
              to="/esqueci-senha"
              className="text-[12px] text-accent hover:text-accent-hover text-center mt-1"
            >
              Esqueci a senha
            </Link>
          </form>
        </div>

        <p className="text-white/30 text-[11px] text-center mt-6">
          © {new Date().getFullYear()} Finex BPO — Todos os direitos reservados
        </p>
      </div>
    </div>
  )
}
