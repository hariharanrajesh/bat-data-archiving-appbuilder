require('dotenv').config()
require('ts-node/register')
const { main } = require('./actions/archive-orchestrator/index.ts')
;(async () => {
  const result = await main(process.env)
  console.log(JSON.stringify(result, null, 2))
})()
