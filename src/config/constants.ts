// アプリケーション定数
export const APP_CONFIG = {
  URLS: {
    COUPON_DETAIL_SEGMENT: 'https://www.skylark.co.jp/app/coupon/segment',
    COUPON_LIST: (brand_id: string) =>
      `https://www.skylark.co.jp/app/main?to=coupon_list&brand=${brand_id}`,
  },
  COOKIES: {
    AUTH_TOKEN: 'auth-token',
    TEST_AUTH_TOKEN: 'test-auth-token',
  },
} as const;

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'ユーザーIDが見つかりません',
  NOT_ELIGIBLE: '抽選対象外です',
  ALREADY_DRAWN: '既に抽選済みです',
  INTERNAL_ERROR: 'サーバーエラーが発生しました',
} as const;
