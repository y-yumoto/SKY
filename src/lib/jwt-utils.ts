/**
 * JWT検証関連のユーティリティ関数
 */

import { jwtVerify, importJWK } from 'jose';
import type { JWTPayload } from '@/types/auth';

/** JSON Web Key (JWK) の型定義 */
interface JWK {
  /** アルゴリズム */
  alg: string;
  /** キータイプ */
  kty: string;
  /** 使用目的 */
  use: string;
  /** RSA公開鍵のmodulus */
  n: string;
  /** RSA公開鍵のexponent */
  e: string;
  /** キーID */
  kid: string;
  /** X.509証明書のSHA-1サムプリント */
  x5t: string;
  /** X.509証明書チェーン */
  x5c: string[];
}

/** JWKS (JSON Web Key Set) レスポンスの型定義 */
interface JWKSResponse {
  /** JWKの配列 */
  keys: JWK[];
}

/** JWKSキャッシュ */
const jwksCache = new Map<
  string,
  { keys: JWK[]; expiry: number; promise?: Promise<JWK[]> }
>();
/** JWKSキャッシュの有効期限（1時間） */
const JWKS_CACHE_TTL = 60 * 60 * 1000;

/**
 * JWTペイロードの型ガード
 * @param obj - チェック対象のオブジェクト
 * @returns JWTPayloadの場合true
 */
function isJWTPayload(obj: unknown): obj is JWTPayload {
  if (typeof obj !== 'object' || obj === null) {
    return false;
  }

  if (!('sub' in obj) || typeof obj.sub !== 'string') return false;
  if (!('iss' in obj) || typeof obj.iss !== 'string') return false;
  if (
    !('aud' in obj) ||
    (typeof obj.aud !== 'string' && !Array.isArray(obj.aud))
  )
    return false;
  if (!('exp' in obj) || typeof obj.exp !== 'number') return false;
  if (!('iat' in obj) || typeof obj.iat !== 'number') return false;

  return true;
}

/**
 * 許可されたドメインかどうかを検証
 * @param domain - 検証対象のドメイン
 * @returns 許可されたドメインの場合true
 */
function isValidDomain(domain: string): boolean {
  const allowedDomains = [
    'dev-skylark.us.auth0.com',
    'skylark-stg.us.auth0.com',
    'prd-skylark.us.auth0.com',
  ];
  return allowedDomains.includes(domain);
}


/**
 * JWKS (JSON Web Key Set) を取得
 * キャッシュ機能付きで、失敗時は3回まで再試行
 * @param domain - Auth0ドメイン
 * @returns JWKの配列
 * @throws 無効なドメインまたは取得失敗時
 */
async function getJWKS(domain: string): Promise<JWK[]> {
  if (!isValidDomain(domain)) {
    throw new Error('Invalid domain');
  }

  const cached = jwksCache.get(domain);

  // キャッシュが有効な場合は返す
  if (cached && Date.now() < cached.expiry) {
    return cached.keys;
  }

  // 既に取得中の場合は同じPromiseを返す
  if (cached?.promise) {
    return cached.promise;
  }

  const fetchPromise = (async () => {
    /**
     * JWKS取得の再試行ロジック
     * @param attempt - 試行回数
     * @returns JWKの配列
     */
    const tryFetch = async (attempt: number): Promise<JWK[]> => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      try {
        const response = await fetch(
          `https://${domain}/.well-known/jwks.json`,
          {
            headers: {
              'User-Agent': 'Skylark-Mini-App/1.0',
              Accept: 'application/json',
              'Cache-Control': 'no-cache',
            },
            signal: controller.signal,
          }
        );

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(
            `JWKS fetch failed: ${response.status} ${response.statusText}`
          );
        }

        const jwks: JWKSResponse = await response.json();

        // レスポンスの妥当性チェック
        if (!jwks.keys || !Array.isArray(jwks.keys) || jwks.keys.length === 0) {
          throw new Error('Invalid JWKS response: no keys found');
        }

        // 各JWKの必須フィールドをチェック
        const invalidKey = jwks.keys.find(
          (key) => !key.kid || !key.kty || !key.use || !key.n || !key.e
        );
        if (invalidKey) {
          throw new Error(
            `Invalid JWK: missing required fields in key ${invalidKey.kid}`
          );
        }

        // キャッシュに保存
        const cacheEntry = {
          keys: jwks.keys,
          expiry: Date.now() + JWKS_CACHE_TTL,
        };
        jwksCache.set(domain, cacheEntry);
        return jwks.keys;
      } catch (error) {
        clearTimeout(timeoutId);
        console.error(`JWKS fetch attempt ${attempt} failed:`, error);

        // 3回まで再試行（指数バックオフ）
        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          return tryFetch(attempt + 1);
        }

        throw error;
      }
    };

    try {
      return await tryFetch(1);
    } catch (error) {
      // 失敗時はキャッシュをクリア
      jwksCache.delete(domain);
      throw new Error(
        `Failed to fetch JWKS after 3 attempts: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  })();

  // 取得中のPromiseをキャッシュに保存
  jwksCache.set(domain, { keys: [], expiry: 0, promise: fetchPromise });
  return fetchPromise;
}


/**
 * JWTトークンを検証
 * @param token - 検証対象のJWTトークン
 * @param domain - Auth0ドメイン
 * @param issuer - 期待するissuer
 * @returns 検証済みのペイロード
 * @throws トークンが無効な場合
 */
export async function verifyJWT(
  token: string,
  domain: string,
  issuer: string
): Promise<JWTPayload & { [key: string]: unknown }> {
  // 基本的な入力検証
  if (!token || typeof token !== 'string') {
    throw new Error('Invalid token: token must be a non-empty string');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format: JWT must have 3 parts');
  }

  // JWTヘッダーをデコード
  const header: {
    kid: string;
    alg: string;
    typ: string;
    [key: string]: unknown;
  } = (() => {
    try {
      return JSON.parse(Buffer.from(parts[0], 'base64').toString());
    } catch {
      throw new Error('Invalid token: malformed JWT header');
    }
  })();

  const payload = (() => {
    try {
      const parsed = JSON.parse(Buffer.from(parts[1], 'base64').toString());
      if (!isJWTPayload(parsed)) {
        throw new Error(
          'Invalid token: payload does not match JWTPayload structure'
        );
      }
      return parsed;
    } catch {
      throw new Error('Invalid token: malformed JWT payload');
    }
  })();

  // ヘッダーの必須フィールドをチェック
  if (!header.kid || !header.alg || !header.typ) {
    throw new Error('Invalid token header: missing required fields');
  }

  if (header.typ !== 'JWT') {
    throw new Error('Invalid token type: expected JWT');
  }

  // ペイロードの必須クレームをチェック
  if (
    !payload.sub ||
    !payload.iss ||
    !payload.aud ||
    !payload.exp ||
    !payload.iat
  ) {
    throw new Error('Invalid token payload: missing required claims');
  }

  const now = Math.floor(Date.now() / 1000);

  // 有効期限をチェック
  if (payload.exp <= now) {
    throw new Error('Token expired');
  }

  // 発行時刻をチェック（5分の猶予）
  if (payload.iat > now + 300) {
    throw new Error('Token issued in the future');
  }

  // issuerをチェック
  if (payload.iss !== issuer) {
    throw new Error(`Invalid issuer: expected ${issuer}, got ${payload.iss}`);
  }

  try {
    const jwks = await getJWKS(domain);

    // 対応するJWKを検索
    const jwk = jwks.find((key) => key.kid === header.kid);
    if (!jwk) {
      console.error('JWK not found:', {
        requestedKid: header.kid,
        availableKids: jwks.map((k) => k.kid),
        domain,
        jwksCount: jwks.length,
        tokenIssuer: payload.iss,
      });
      throw new Error('JWK not found');
    }

    // アルゴリズムの一致をチェック
    if (jwk.alg !== header.alg) {
      throw new Error(
        `Algorithm mismatch: JWK has ${jwk.alg}, token has ${header.alg}`
      );
    }

    // 公開鍵をインポートしてトークンを検証
    const publicKey = await importJWK(jwk, jwk.alg);
    const { payload: verifiedPayload } = await jwtVerify(token, publicKey, {
      issuer: issuer,
      audience: [`https://${domain}/api/v2/`, `https://${domain}/userinfo`],
      clockTolerance: 300, // 5分の時刻ずれを許容
    });

    return {
      sub: verifiedPayload.sub!,
      iss: verifiedPayload.iss!,
      aud: verifiedPayload.aud!,
      exp: verifiedPayload.exp!,
      iat: verifiedPayload.iat!,
      ...verifiedPayload,
    };
  } catch (error) {
    throw error;
  }
}