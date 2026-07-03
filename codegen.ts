import type { CodegenConfig } from '@graphql-codegen/cli'

// A sémát lokálisan tároljuk (schema.graphql), hogy a generálás ne függjön a
// beta API sebességétől. Frissítés: npm run codegen:schema, majd npm run codegen.
const config: CodegenConfig = {
  schema: './schema.graphql',
  documents: ['src/api/operations.graphql'],
  generates: {
    './src/api/generated/graphql.ts': {
      plugins: ['typescript', 'typescript-operations', 'typed-document-node'],
      config: {
        enumsAsTypes: true,
        skipTypename: true,
        useTypeImports: true,
        avoidOptionals: { field: true },
      },
    },
  },
}

export default config
