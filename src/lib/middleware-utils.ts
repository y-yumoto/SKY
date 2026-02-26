/**
 * ミドルウェア用のヘルパー関数
 */

import { NextRequest, NextResponse } from 'next/server';
import { APP_CONFIG } from '@/config/constants';
import type { JWTPayload } from '@/types/auth';

/**
 * ログ出力ヘルパー
 */
export function log(message: string, data?: Record<string, unknown>) {
  if (data) {
    console.error(message, JSON.stringify(data));
  } else {
    console.error(message);
  }
}

/**
 * 開発環境でのみログ出力
 */
export function logDev(message: string, data?: Record<string, unknown>) {
  if (process.env.NEXT_PUBLIC_APP_ENV !== 'prd') {
    log(message, data);
  }
}

/**
 * テスト認証の処理
 */
export function handleTestAuth(request: NextRequest): NextResponse {
  const testToken =
    request.cookies.get(APP_CONFIG.COOKIES.TEST_AUTH_TOKEN)?.value ??
    'test-user-dev';
  const response = NextResponse.next();
  response.headers.set('x-user-id', testToken);
  response.headers.set('x-user-email', `${testToken}@example.com`);
  // テスト認証モードでは有効期限を24時間後に設定
  const testExpiration = Math.floor(Date.now() / 1000) + 86400;
  response.headers.set('x-token-exp', testExpiration.toString());
  return response;
}

/**
 * 認証設定を取得
 */
export function getAuthConfig() {
  return {
    domain: process.env.AUTH0_DOMAIN || 'dev-skylark.us.auth0.com',
    issuer: process.env.AUTH0_ISSUER || 'https://login-dev.skylark-app.net/',
  };
}

/**
 * リクエストからトークンを抽出
 */
export function extractToken(request: NextRequest): string | undefined {
  const authHeader = request.headers.get('authorization');
  return authHeader?.startsWith('Bearer ')
    ? authHeader.substring(7)
    : request.cookies.get(APP_CONFIG.COOKIES.AUTH_TOKEN)?.value;
}

/**
 * 開発環境用の自動トークンを取得
 */
export function getDevAutoToken(): string | undefined {
  // 本番環境では使用しない
  if (process.env.NEXT_PUBLIC_APP_ENV === 'prd') {
    return undefined;
  }
  return process.env.DEV_AUTO_TOKEN;
}

/**
 * リクエストからトークンを抽出（開発用自動トークン対応）
 */
export function extractTokenWithDevFallback(request: NextRequest): {
  token: string | undefined;
  source: 'header' | 'cookie' | 'dev-auto' | 'none';
} {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return { token: authHeader.substring(7), source: 'header' };
  }

  const cookieToken = request.cookies.get(APP_CONFIG.COOKIES.AUTH_TOKEN)?.value;
  if (cookieToken) {
    return { token: cookieToken, source: 'cookie' };
  }

  // 開発環境でトークンがない場合、DEV_AUTO_TOKENを使用
  const devToken = getDevAutoToken();
  if (devToken) {
    return { token: devToken, source: 'dev-auto' };
  }

  return { token: undefined, source: 'none' };
}

/**
 * 未認証レスポンスを作成
 */
export function createUnauthorizedResponse(
  request: NextRequest,
  error: string,
  reason?: string
): NextResponse {
  if (request.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { error: 'トークンが無効です', code: 'INVALID_TOKEN' },
      { status: 401 }
    );
  }
  const redirectUrl = new URL('/unauthorized', request.url);
  redirectUrl.searchParams.set('error', error);
  if (reason) redirectUrl.searchParams.set('reason', reason);
  return NextResponse.redirect(redirectUrl);
}

/**
 * 認証済みレスポンスを作成
 */
export function createAuthenticatedResponse(
  payload: JWTPayload & { email?: string },
  token?: string
): NextResponse {
  const response = NextResponse.next();

  if (token) {
    response.cookies.set(APP_CONFIG.COOKIES.AUTH_TOKEN, token, {
      maxAge: 3600,
      path: '/',
      secure: true,
      httpOnly: false, // WebViewでCookieを読み取り可能に
      sameSite: 'none',
    });
  }

  response.headers.set('x-user-id', payload.sub || '');
  response.headers.set('x-user-email', payload.email || '');
  if (payload.exp) {
    response.headers.set('x-token-exp', payload.exp.toString());
  }
  return response;
}
