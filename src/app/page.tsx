'use client';

import { useEffect, useState } from 'react';

interface UserData {
  userId: string;
  email: string | null;
  tokenExpiration: number | null;
}

export default function Home() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/me')
      .then((res) => {
        if (!res.ok) {
          return res.json().then((errorData) => {
            throw new Error(
              errorData.error || `認証に失敗しました (${res.status})`
            );
          });
        }
        return res.json();
      })
      .then((data) => {
        if (data.success) {
          setUserData(data.data);
        } else {
          setError('ユーザー情報の取得に失敗しました');
        }
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-center">
          AI駆動開発ハンズオン
        </h1>
        <p className="text-center text-gray-600">
          テンプレートアプリへようこそ
        </p>

        <div className="bg-bg-secondary p-6 rounded-lg space-y-4">
          <h2 className="text-xl font-bold">ユーザー情報</h2>
          {loading ? (
            <p className="text-sm text-gray-600">読み込み中...</p>
          ) : error ? (
            <div className="space-y-3">
              <div className="p-3 bg-red-50 border border-red-200 rounded">
                <p className="text-sm font-medium text-red-800">エラー</p>
                <p className="text-sm text-red-600 mt-1">{error}</p>
              </div>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                <p className="text-xs font-medium text-blue-800 mb-2">
                  解決方法:
                </p>
                <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                  <li>
                    トークンが期限切れの場合: .envの<code>DEV_AUTO_TOKEN</code>
                    を新しいトークンに更新してください
                  </li>
                  <li>
                    すぐに動作確認したい場合: .envで
                    <code>NEXT_PUBLIC_ENABLE_TEST_AUTH=true</code>
                    に設定してテスト認証モードを有効化
                  </li>
                </ul>
              </div>
            </div>
          ) : userData ? (
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium">User ID:</span>
                <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                  {userData.userId}
                </code>
              </div>
              {userData.email && (
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium">Email:</span>
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                    {userData.email}
                  </code>
                </div>
              )}
              {userData.tokenExpiration && (
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium">トークン有効期限:</span>
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                    {new Date(userData.tokenExpiration * 1000).toLocaleString(
                      'ja-JP',
                      {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      }
                    )}
                  </code>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      userData.tokenExpiration * 1000 > Date.now()
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {userData.tokenExpiration * 1000 > Date.now()
                      ? '有効'
                      : '期限切れ'}
                  </span>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="bg-bg-secondary p-6 rounded-lg space-y-4">
          <h2 className="text-xl font-bold">認証テスト</h2>
          <p className="text-sm text-gray-600">
            認証が必要なAPIエンドポイント: <code>/api/me</code>
          </p>
          <div className="space-y-2">
            <p className="text-sm">
              Authorization ヘッダーまたは Cookie でJWTトークンを送信してください。
            </p>
          </div>
        </div>

        <div className="bg-bg-secondary p-6 rounded-lg space-y-4">
          <h2 className="text-xl font-bold">環境設定</h2>
          <ul className="text-sm space-y-1">
            <li>
              <code>AUTH0_DOMAIN</code>: Auth0ドメイン
            </li>
            <li>
              <code>AUTH0_ISSUER</code>: JWTのissuer
            </li>
            <li>
              <code>NEXT_PUBLIC_ENABLE_TEST_AUTH</code>: テスト認証モード
            </li>
            <li>
              <code>DEV_AUTO_TOKEN</code>: 開発環境用自動トークン
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
