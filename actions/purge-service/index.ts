import { executePurge } from '../../services/purge/purgeEngine'
import { ok, error } from '../../lib/response'

export async function main(params: any = {}) {
  try { return ok(await executePurge(params)) } catch (e) { return error(e as Error, 400) }
}
