const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const TEST_TOKEN = process.env.TEST_TOKEN || '';
const MINI_APP_URL = process.env.MINI_APP_URL || 'http://localhost:3000';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ヘルスチェック
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// トークン取得
app.get('/api/token', (req, res) => {
  res.json({
    token: TEST_TOKEN,
    miniAppUrl: MINI_APP_URL,
    hasToken: !!TEST_TOKEN
  });
});

// プロキシエンドポイント - Authorizationヘッダー付きでミニアプリにリクエスト
app.get('/proxy', async (req, res) => {
  const targetPath = req.query.path || '/';
  const targetUrl = `${MINI_APP_URL}${targetPath}`;
  
  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`,
        'User-Agent': 'MobileApp-Emulator/1.0 (WebView)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'manual'
    });

    // リダイレクトの場合
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (location) {
        // 相対パスの場合はプロキシ経由に変換
        const redirectPath = location.startsWith('http') 
          ? new URL(location).pathname 
          : location;
        return res.redirect(`/proxy?path=${encodeURIComponent(redirectPath)}`);
      }
    }

    // レスポンスヘッダーをコピー
    const contentType = response.headers.get('content-type') || 'text/html';
    res.setHeader('Content-Type', contentType);

    // Set-Cookieヘッダーを転送
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      res.setHeader('Set-Cookie', setCookie);
    }

    // HTMLの場合、リンクをプロキシ経由に書き換え
    if (contentType.includes('text/html')) {
      let html = await response.text();
      // 相対リンクをプロキシ経由に変換
      html = html.replace(/href="\/([^"]*?)"/g, 'href="/proxy?path=/$1"');
      html = html.replace(/src="\/([^"]*?)"/g, 'src="/proxy?path=/$1"');
      html = html.replace(/action="\/([^"]*?)"/g, 'action="/proxy?path=/$1"');
      res.send(html);
    } else {
      // その他のコンテンツはそのまま転送
      const buffer = await response.arrayBuffer();
      res.send(Buffer.from(buffer));
    }
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Proxy request failed', message: error.message });
  }
});

// APIプロキシ - JSON APIリクエスト用
app.all('/api-proxy/*', async (req, res) => {
  const targetPath = req.params[0];
  const targetUrl = `${MINI_APP_URL}/api/${targetPath}`;
  
  console.log('API Proxy request:', { targetUrl, method: req.method });
  console.log('Authorization header:', `Bearer ${TEST_TOKEN.substring(0, 50)}...`);
  
  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`,
        'Content-Type': 'application/json',
        'User-Agent': 'MobileApp-Emulator/1.0 (WebView)',
      },
      body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined,
      redirect: 'follow'  // リダイレクトを追跡
    });

    console.log('API Proxy response:', { 
      status: response.status, 
      contentType: response.headers.get('content-type'),
      finalUrl: response.url
    });

    const contentType = response.headers.get('content-type') || '';
    
    // JSONレスポンスの場合
    if (contentType.includes('application/json')) {
      const data = await response.json();
      res.status(response.status).json(data);
    } else {
      // HTMLやその他のレスポンス（リダイレクトなど）
      const text = await response.text();
      res.status(response.status).json({ 
        error: 'Non-JSON response',
        status: response.status,
        contentType,
        redirected: response.redirected,
        finalUrl: response.url,
        body: text.substring(0, 500)
      });
    }
  } catch (error) {
    console.error('API Proxy error:', error);
    res.status(500).json({ error: 'API proxy request failed', message: error.message });
  }
});

// メインページ
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Support App running on http://localhost:${PORT}`);
  console.log(`Mini App URL: ${MINI_APP_URL}`);
  console.log(`Token configured: ${TEST_TOKEN ? 'Yes' : 'No'}`);
});
