import { getIntrospectionQuery, buildClientSchema, printSchema } from 'graphql'
import { writeFileSync } from 'node:fs'

const endpoint =
  process.env.VITE_GRAPHQL_ENDPOINT ?? 'https://api.beta.deliverygateway.io/graphql/public'

const res = await fetch(endpoint, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ query: getIntrospectionQuery() }),
})
const json = await res.json()
if (json.errors) {
  console.error(JSON.stringify(json.errors, null, 2))
  process.exit(1)
}

writeFileSync('schema.graphql', printSchema(buildClientSchema(json.data)) + '\n')
console.log('schema.graphql updated from', endpoint)
