import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI駆動開発ハンズオン',
  description: 'AI駆動開発ハンズオン用テンプレートアプリ',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
