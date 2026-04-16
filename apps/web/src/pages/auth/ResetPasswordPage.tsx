import { FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { resetPassword } from '@/services/auth.service'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function ResetPasswordPage() {
  const { token = '' } = useParams<{ token: string }>()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError('Senhas não conferem')
      return
    }
    setLoading(true)
    try {
      await resetPassword(token, password)
      navigate('/login', { replace: true })
    } catch {
      setError('Token inválido ou expirado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-sidebar p-6">
      <div className="w-full max-w-md bg-surface rounded-card p-8 shadow-2xl">
        <h2 className="text-text-primary text-[18px] font-semibold mb-1">Nova senha</h2>
        <p className="text-text-muted text-[13px] mb-6">Escolha uma senha forte</p>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input
            label="Nova senha"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Confirmar senha"
            type="password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {error && (
            <div className="bg-danger-bg border border-danger/30 text-danger text-[12px] px-3 py-2 rounded-input">
              {error}
            </div>
          )}
          <Button type="submit" disabled={loading} className="h-10 justify-center">
            {loading ? 'Salvando…' : 'Redefinir senha'}
          </Button>
          <Link to="/login" className="text-[12px] text-accent hover:text-accent-hover text-center">
            ← Voltar ao login
          </Link>
        </form>
      </div>
    </div>
  )
}
