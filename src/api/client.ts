import { GraphQLClient } from 'graphql-request'
import { config } from '@/config'

export const gqlClient = new GraphQLClient(config.graphqlEndpoint, {
  headers: { 'content-type': 'application/json' },
})

export class ApiError extends Error {
  constructor(
    message: string,
    readonly cause?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
