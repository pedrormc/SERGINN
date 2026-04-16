import { useEffect, useState } from 'react'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import {
  createUser,
  deleteUser,
  listUsers,
  type AdminUser,
} from '@/services/users.service'
import type { UserRole } from '@/types'
import { formatDate } from '@/utils/format'

export function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [open, setOpen] = useState(false)

  async function load() {
    const u = await listUsers()
    setUsers(u)
  }

  useEffect(() => {
    load().catch(() => {})
  }, [])

  const columns: Column<AdminUser>[] = [
    { key: 'name', header: 'Nome', render: (r) => r.name },
    { key: 'email', header: 'E-mail', render: (r) => r.email },
    {
      key: 'role',
      header: 'Role',
      render: (r) => <Badge variant={r.role === 'ADMIN' ? 'blue' : 'gray'}>{r.role}</Badge>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={r.isActive ? 'green' : 'red'}>{r.isActive ? 'Ativo' : 'Inativo'}</Badge>
      ),
    },
    { key: 'created', header: 'Criado em', render: (r) => formatDate(r.createdAt) },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (r) =>
        r.isActive ? (
          <Button
            size="xs"
            variant="secondary"
            onClick={async () => {
              await deleteUser(r.id)
              load()
            }}
          >
            Desativar
          </Button>
        ) : null,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center">
        <Button className="ml-auto" onClick={() => setOpen(true)}>
          + Novo usuário
        </Button>
      </div>

      <DataTable columns={columns} rows={users} getRowKey={(r) => r.id} />

      <NewUserModal
        open={open}
        onClose={() => setOpen(false)}
        onCreated={() => {
          setOpen(false)
          load()
        }}
      />
    </div>
  )
}

function NewUserModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: () => void
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('ADMIN')
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setLoading(true)
    try {
      await createUser({ name, email, password, role })
      onCreated()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Novo usuário">
      <div className="flex flex-col gap-3">
        <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input
          label="Senha"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-medium text-text-secondary">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-10 rounded-input border border-border bg-surface px-3 text-[13px]"
          >
            <option value="ADMIN">ADMIN</option>
            <option value="CLIENT">CLIENT</option>
          </select>
        </div>
        <div className="flex gap-2 justify-end mt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={loading}>
            {loading ? 'Salvando…' : 'Criar usuário'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
