import { NextRequest, NextResponse } from 'next/server';
import { verifyJWT } from './lib/jwt-utils';
import {
  log,
  logDev,
  handleTestAuth,
  getAuthConfig,
  extractToken,
  extractTokenWithDevFallback,
  createUnauthorizedResponse,
  createAuthenticatedResponse,
} from './lib/middleware-utils';
import { APP_CONFIG } from './config/constants';

export async function middleware(request: NextRequest) {
  if (
    process.env.NEXT_PUBLIC_APP_ENV === 'prd' &&
    request.nextUrl.pathname.startsWith('/api/test/')
  ) {
    return NextResponse.json(
      { error: 'Test API is only available in development environment' },
      { status: 404 }
    );
  }

  // 静的アセットは認証をスキップ
  if (
    request.nextUrl.pathname.match(
      /\.(png|jpg|jpeg|gif|svg|css|js|ico|woff|woff2)$/
    )
  ) {
    return NextResponse.next();
  }

  if (process.env.NEXT_PUBLIC_ENABLE_TEST_AUTH === 'true') {
    return handleTestAuth(request);
  }

  const { token, source } = extractTokenWithDevFallback(request);
  const userAgent = request.headers.get('user-agent') || '';
  const cookieToken = request.cookies.get(APP_CONFIG.COOKIES.AUTH_TOKEN)?.value;
  const authHeader = request.headers.get('authorization');

  // デバッグログ（開発環境のみ）
  logDev('WebView Debug:', {
    path: request.nextUrl.pathname,
    userAgent,
    hasCookie: !!cookieToken,
    hasAuthHeader: !!authHeader,
    tokenSource: source,
    usingDevAutoToken: source === 'dev-auto',
    cookieLength: cookieToken?.length || 0,
  });

  if (!token) {
    return createUnauthorizedResponse(request, 'no_token');
  }

  const { domain, issuer } = getAuthConfig();

  try {
    const payload = await verifyJWT(token, domain, issuer);
    return createAuthenticatedResponse(payload, token);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    // 開発環境で自動トークンが期限切れの場合、わかりやすいメッセージ
    if (source === 'dev-auto' && errorMessage.includes('expired')) {
      log('⚠️  DEV_AUTO_TOKEN has expired. Please update it in .env file');
    }

    log('Token verification failed:', { error: errorMessage });

    // 詳細ログ（開発環境のみ）
    logDev('Token verification details:', {
      userAgent,
      path: request.nextUrl.pathname,
      domain,
      issuer,
      tokenSource: source,
      usingDevAutoToken: source === 'dev-auto',
      cookieExists: !!cookieToken,
      authHeaderExists: !!authHeader,
    });

    const reason = errorMessage.includes('expired') ? 'expired' : 'invalid';
    return createUnauthorizedResponse(request, 'invalid_token', reason);
  }
}

export const config = {
  matcher: ['/api/me', '/api/test(.*)'],
};
