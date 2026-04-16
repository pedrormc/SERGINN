import { api } from './api'
import type { DocumentItem, DocumentType, ProcessingStatus, Paginated } from '@/types'

export interface DocumentFilters {
  clientId?: string
  documentType?: DocumentType
  processingStatus?: ProcessingStatus
  page?: number
  limit?: number
}

export async function listDocuments(filters: DocumentFilters = {}): Promise<Paginated<DocumentItem>> {
  const { data } = await api.get<Paginated<DocumentItem>>('/documents', { params: filters })
  return data
}

export async function uploadDocument(
  file: File,
  clientId: string,
  documentType: DocumentType,
): Promise<DocumentItem> {
  const form = new FormData()
  form.append('file', file)
  form.append('clientId', clientId)
  form.append('documentType', documentType)
  const { data } = await api.post<DocumentItem>('/documents/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export function downloadUrl(id: string): string {
  return `${import.meta.env.VITE_API_URL ?? ''}/documents/${id}/download`
}

export async function deleteDocument(id: string): Promise<void> {
  await api.delete(`/documents/${id}`)
}
