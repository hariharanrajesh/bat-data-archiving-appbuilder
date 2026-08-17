import { runArchive } from '../../lib/archiveEngine'
import { ok, error } from '../../lib/response'
import { RuntimeParams } from '../../lib/types'

export async function main(params: RuntimeParams = process.env) {
  try { return ok(await runArchive(params)) } catch (e) { console.error(e); return error(e as Error) }
}

if (require.main === module) main(process.env).then((r) => console.log(JSON.stringify(r, null, 2)))
