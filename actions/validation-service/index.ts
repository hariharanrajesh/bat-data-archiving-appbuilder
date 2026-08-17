import { validateArchive } from '../../lib/validator'
import { ok, error } from '../../lib/response'

export async function main(params: any = {}) {
  try { return ok(validateArchive(params)) } catch (e) { return error(e as Error, 400) }
}
