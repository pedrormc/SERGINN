import { FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '@/services/auth.service'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { LogoIcon } from '@/components/layout/nav-icons'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await forgotPassword(email)
      setSent(true)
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
        </div>
        <div className="bg-surface rounded-card p-8 shadow-2xl">
          {sent ? (
            <>
              <h2 className="text-text-primary text-[18px] font-semibold mb-2">E-mail enviado</h2>
              <p className="text-text-muted text-[13px] mb-6">
                Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha.
              </p>
              <Link to="/login" className="text-[12px] text-accent hover:text-accent-hover">
                ← Voltar ao login
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-text-primary text-[18px] font-semibold mb-1">Recuperar senha</h2>
              <p className="text-text-muted text-[13px] mb-6">
                Digite seu e-mail para receber instruções.
              </p>
              <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <Input
                  label="E-mail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                />
                <Button type="submit" disabled={loading} className="h-10 justify-center mt-2">
                  {loading ? 'Enviando…' : 'Enviar instruções'}
                </Button>
                <Link
                  to="/login"
                  className="text-[12px] text-accent hover:text-accent-hover text-center mt-1"
                >
                  ← Voltar ao login
                </Link>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
