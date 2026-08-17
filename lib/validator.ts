import crypto from 'crypto'

export interface ArchiveValidationInput {
  entity: string
  sourceCount: number
  archiveCount: number
  csv: string
}

export function sha256(content: string): string {
  return crypto.createHash('sha256').update(content || '').digest('hex')
}

export function validateArchive({ entity, sourceCount, archiveCount, csv }: ArchiveValidationInput) {
  const checksum = sha256(csv)
  return {
    entity,
    sourceCount,
    archiveCount,
    checksum,
    status: sourceCount === archiveCount ? 'PASS' : 'FAIL'
  }
}

export function allPassed(validations: Array<{ status: string }>): boolean {
  return validations.every((v) => v.status === 'PASS')
}
