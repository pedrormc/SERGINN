import { DataSource, Repository } from 'typeorm'
import * as bcrypt from 'bcrypt'
import { User } from '../../modules/users/user.entity'

export interface SeededAdmins {
  admin: User
  ana: User
  pedro: User
}

export async function seedAdmins(dataSource: DataSource): Promise<SeededAdmins> {
  const users = dataSource.getRepository(User)
  const adminHash = await bcrypt.hash('Admin@123', 12)

  const admin = await upsertUser(users, {
    email: 'admin@finexbpo.com.br',
    passwordHash: adminHash,
    refreshTokenHash: null,
    role: 'ADMIN',
    name: 'Admin Master',
    avatarUrl: null,
    isActive: true,
    clientId: null,
  })

  const ana = await upsertUser(users, {
    email: 'ana@finexbpo.com.br',
    passwordHash: adminHash,
    refreshTokenHash: null,
    role: 'ADMIN',
    name: 'Ana Silva',
    avatarUrl: null,
    isActive: true,
    clientId: null,
  })

  const pedro = await upsertUser(users, {
    email: 'pedro@finexbpo.com.br',
    passwordHash: adminHash,
    refreshTokenHash: null,
    role: 'ADMIN',
    name: 'Pedro Costa',
    avatarUrl: null,
    isActive: true,
    clientId: null,
  })

  return { admin, ana, pedro }
}

export async function seedClientUser(
  dataSource: DataSource,
  planatelId: string,
): Promise<User> {
  const users = dataSource.getRepository(User)
  const clientHash = await bcrypt.hash('Cliente@123', 12)

  return upsertUser(users, {
    email: 'lucas@planatel.com.br',
    passwordHash: clientHash,
    refreshTokenHash: null,
    role: 'CLIENT',
    name: 'Lucas Oliveira',
    avatarUrl: null,
    isActive: true,
    clientId: planatelId,
  })
}

async function upsertUser(
  repo: Repository<User>,
  payload: Partial<User> & { email: string },
): Promise<User> {
  const existing = await repo.findOne({ where: { email: payload.email } })
  if (existing) return existing
  const created = repo.create(payload)
  return repo.save(created)
}
