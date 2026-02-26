// 認証関連の型定義
export interface JWTPayload {
  sub: string;
  aud: string | string[];
  iss: string;
  exp: number;
  iat: number;
  [key: string]: unknown;
}

export interface ValidationResult {
  userId: string;
}
