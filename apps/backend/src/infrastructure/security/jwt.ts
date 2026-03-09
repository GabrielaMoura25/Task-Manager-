import jwt from 'jsonwebtoken';

export interface AuthJwtPayload {
  userId: string;
}

export function signAuthToken(payload: AuthJwtPayload, secret: string): string {
  return jwt.sign(payload, secret, { expiresIn: '1d' });
}

export function verifyAuthToken(token: string, secret: string): AuthJwtPayload {
  const decoded = jwt.verify(token, secret);

  if (typeof decoded !== 'object' || !decoded || !('userId' in decoded)) {
    throw new Error('Invalid token payload');
  }

  return {
    userId: String(decoded.userId)
  };
}
