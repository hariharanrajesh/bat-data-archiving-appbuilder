import fs from 'fs'
import path from 'path'
import { BlobServiceClient } from '@azure/storage-blob'

function writeLocalFile(blobName: string, content: string) {
  const filePath = path.join(process.cwd(), 'archive-output', blobName)
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content)
  return { uploaded: true, localFile: filePath }
}

function container(connectionString: string | undefined, containerName: string) {
  if (!connectionString) throw new Error('AZURE_STORAGE_CONNECTION_STRING is required when DRY_RUN=false')
  return BlobServiceClient.fromConnectionString(connectionString).getContainerClient(containerName)
}

export async function uploadCsv({ connectionString, containerName, blobName, csv, metadata }: any) {
  if (process.env.LOCAL_ARCHIVE_MODE === 'true') return writeLocalFile(blobName, csv)
  const cc = container(connectionString, containerName)
  await cc.createIfNotExists()
  const bc = cc.getBlockBlobClient(blobName)
  await bc.upload(csv, Buffer.byteLength(csv), { blobHTTPHeaders: { blobContentType: 'text/csv' }, metadata })
  return { blobName, url: bc.url, uploaded: true }
}

export async function uploadJson({ connectionString, containerName, blobName, data, metadata }: any) {
  if (process.env.LOCAL_ARCHIVE_MODE === 'true') return writeLocalFile(blobName, JSON.stringify(data, null, 2))
  const cc = container(connectionString, containerName)
  await cc.createIfNotExists()
  const bc = cc.getBlockBlobClient(blobName)
  const body = JSON.stringify(data, null, 2)
  await bc.upload(body, Buffer.byteLength(body), { blobHTTPHeaders: { blobContentType: 'application/json' }, metadata })
  return { blobName, url: bc.url, uploaded: true }
}
