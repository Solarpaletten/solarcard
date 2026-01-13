// types/next-auth.d.ts
import { DefaultSession, DefaultUser } from 'next-auth'
import { JWT, DefaultJWT } from 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      cityId: string | null
      cityName?: string
    } & DefaultSession['user']
  }

  interface User extends DefaultUser {
    cityId: string | null
    cityName?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id: string
    cityId: string | null
    cityName?: string
  }
}
