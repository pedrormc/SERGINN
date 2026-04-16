import { Readable } from 'stream'

export interface StoredFile {
  /** Caminho relativo ao `uploads.dest` */
  path: string
  /** Caminho absoluto no filesystem */
  absolutePath: string
}

export interface Storage {
  save(
    file: { originalname: string; buffer: Buffer; mimetype: string },
    subfolder: string,
  ): Promise<StoredFile>
  readStream(path: string): Readable
  remove(path: string): Promise<void>
}

export const STORAGE_TOKEN = Symbol('STORAGE_TOKEN')
