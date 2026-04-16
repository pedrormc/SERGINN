import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { DataTable, Column } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  downloadUrl,
  listDocuments,
  uploadDocument,
} from '@/services/documents.service'
import { listClients } from '@/services/clients.service'
import type { Client, DocumentItem, DocumentType, ProcessingStatus } from '@/types'
import { formatDate } from '@/utils/format'

const typeLabel: Record<DocumentType, string> = {
  NF_E: 'NF-e',
  NFS_E: 'NFS-e',
  BOLETO: 'Boleto',
  EXTRATO: 'Extrato',
  CONTRATO: 'Contrato',
  COMPROVANTE: 'Comprovante',
  OUTRO: 'Outro',
}

const statusBadge: Record<ProcessingStatus, 'gray' | 'blue' | 'green' | 'red'> = {
  PENDENTE: 'gray',
  PROCESSADO: 'blue',
  IMPORTADO: 'green',
  REJEITADO: 'red',
}

export function DocumentsPage() {
  const [docs, setDocs] = useState<DocumentItem[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [clientFilter, setClientFilter] = useState<string>('')
  const [typeFilter, setTypeFilter] = useState<DocumentType | ''>('')
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploadClientId, setUploadClientId] = useState<string>('')
  const [uploadType, setUploadType] = useState<DocumentType>('OUTRO')

  async function load() {
    const r = await listDocuments({
      clientId: clientFilter || undefined,
      documentType: typeFilter || undefined,
      limit: 100,
    })
    setDocs(r.items)
  }

  useEffect(() => {
    listClients().then((c) => {
      setClients(c)
      if (c.length > 0) setUploadClientId(c[0].id)
    })
  }, [])

  useEffect(() => {
    load().catch(() => {})
  }, [clientFilter, typeFilter])

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !uploadClientId) return
    await uploadDocument(file, uploadClientId, uploadType)
    if (fileRef.current) fileRef.current.value = ''
    await load()
  }

  const columns: Column<DocumentItem>[] = [
    { key: 'name', header: 'Documento', render: (r) => r.originalName },
    {
      key: 'client',
      header: 'Cliente',
      render: (r) => clients.find((c) => c.id === r.clientId)?.companyName ?? '—',
    },
    {
      key: 'type',
      header: 'Tipo',
      render: (r) => <Badge variant="blue">{typeLabel[r.documentType]}</Badge>,
    },
    {
      key: 'size',
      header: 'Tamanho',
      render: (r) => `${(r.sizeBytes / 1024).toFixed(0)} KB`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge variant={statusBadge[r.processingStatus]}>{r.processingStatus}</Badge>
      ),
    },
    { key: 'date', header: 'Enviado em', render: (r) => formatDate(r.createdAt) },
    {
      key: 'action',
      header: '',
      align: 'right',
      render: (r) => (
        <a
          href={downloadUrl(r.id)}
          target="_blank"
          rel="noreferrer"
          className="text-[12px] text-accent hover:text-accent-hover"
        >
          Baixar
        </a>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={clientFilter}
          onChange={(e) => setClientFilter(e.target.value)}
          className="h-9 rounded-input border border-border bg-surface px-3 text-[13px]"
        >
          <option value="">Todos os clientes</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.companyName}
            </option>
          ))}
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as DocumentType)}
          className="h-9 rounded-input border border-border bg-surface px-3 text-[13px]"
        >
          <option value="">Todos os tipos</option>
          {(Object.keys(typeLabel) as DocumentType[]).map((t) => (
            <option key={t} value={t}>
              {typeLabel[t]}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-2">
          <select
            value={uploadClientId}
            onChange={(e) => setUploadClientId(e.target.value)}
            className="h-9 rounded-input border border-border bg-surface px-3 text-[13px]"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.companyName}
              </option>
            ))}
          </select>
          <select
            value={uploadType}
            onChange={(e) => setUploadType(e.target.value as DocumentType)}
            className="h-9 rounded-input border border-border bg-surface px-3 text-[13px]"
          >
            {(Object.keys(typeLabel) as DocumentType[]).map((t) => (
              <option key={t} value={t}>
                {typeLabel[t]}
              </option>
            ))}
          </select>
          <input ref={fileRef} type="file" hidden onChange={onUpload} />
          <Button onClick={() => fileRef.current?.click()} disabled={!uploadClientId}>
            + Upload
          </Button>
        </div>
      </div>

      <DataTable columns={columns} rows={docs} getRowKey={(r) => r.id} />
    </div>
  )
}
