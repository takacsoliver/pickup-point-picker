function required(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name] as string | undefined
  if (!value) {
    throw new Error(
      `Hiányzó környezeti változó: ${name}. Másold le a .env.example fájlt .env néven.`,
    )
  }
  return value
}

export const config = {
  graphqlEndpoint: required('VITE_GRAPHQL_ENDPOINT'),
  sessionId: required('VITE_SESSION_ID'),
  nominatimEndpoint:
    import.meta.env.VITE_NOMINATIM_ENDPOINT ?? 'https://nominatim.openstreetmap.org/search',
} as const

export const DEFAULT_CENTER: [number, number] = [47.4979, 19.0402]
export const DEFAULT_ZOOM = 13

// Egy viewport-lekérés felső határa. A Supercluster ennél nagyságrendekkel többet is
// elbír; a valódi korlát a beta API válaszideje (a sorok számával nő), ezért nem kérünk
// le korlátlanul. Efölött a UI jelzi a csonkolást ("nagyíts rá").
export const MAX_POINTS_PER_VIEWPORT = 2500
