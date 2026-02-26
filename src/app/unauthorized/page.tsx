export const metadata = {
  title: '認証エラー',
};

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-bold text-red-600">ログインが必要です</h1>
        <p className="text-gray-600">
          このページにアクセスするには認証が必要です。
          有効なJWTトークンを使用してアクセスしてください。
        </p>
      </div>
    </main>
  );
}
