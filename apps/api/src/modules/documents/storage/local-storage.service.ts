import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createReadStream, promises as fs } from 'fs'
import { join, resolve } from 'path'
import { Readable } from 'stream'
import { v4 as uuidv4 } from 'uuid'
import { Storage, StoredFile } from './storage.interface'

@Injectable()
export class LocalStorageService implements Storage {
  private readonly baseDir: string

  constructor(config: ConfigService) {
    const dest = config.get<string>('uploads.dest') ?? './uploads'
    this.baseDir = resolve(dest)
  }

  async save(
    file: { originalname: string; buffer: Buffer; mimetype: string },
    subfolder: string,
  ): Promise<StoredFile> {
    const safeFolder = subfolder.replace(/[^a-zA-Z0-9_-]/g, '_')
    const folder = join(this.baseDir, safeFolder)
    await fs.mkdir(folder, { recursive: true })

    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    const filename = `${uuidv4()}-${safeName}`
    const absolutePath = join(folder, filename)
    await fs.writeFile(absolutePath, file.buffer)
    const relativePath = join(safeFolder, filename)
    return { path: relativePath, absolutePath }
  }

  readStream(path: string): Readable {
    const abs = this.absolute(path)
    return createReadStream(abs)
  }

  async remove(path: string): Promise<void> {
    const abs = this.absolute(path)
    await fs.rm(abs, { force: true })
  }

  private absolute(path: string): string {
    const full = resolve(this.baseDir, path)
    if (!full.startsWith(this.baseDir)) {
      throw new Error('Path traversal detectado')
    }
    return full
  }
}
