import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id');
  const userEmail = request.headers.get('x-user-email');
  const tokenExp = request.headers.get('x-token-exp');

  if (!userId) {
    return NextResponse.json(
      { error: 'ユーザーIDが見つかりません', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      userId,
      email: userEmail || null,
      tokenExpiration: tokenExp ? parseInt(tokenExp, 10) : null,
    },
  });
}
