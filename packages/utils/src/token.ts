import { SignJWT, jwtVerify } from 'jose';

export interface JwtPayload {
  sub: string;
  username: string;
}

export async function signJwt(
  payload: JwtPayload,
  secret: string,
  expiresIn = '7d'
): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);
  return new SignJWT({ username: payload.username })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey);
}

export async function verifyJwt(token: string, secret: string): Promise<JwtPayload> {
  const secretKey = new TextEncoder().encode(secret);
  const { payload } = await jwtVerify(token, secretKey);
  return {
    sub: payload.sub as string,
    username: payload['username'] as string,
  };
}
