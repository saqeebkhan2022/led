
'use client';

import { useState } from 'react';
import { defaults } from './symbols';

export default function Home() {
  const [symbols, setSymbols] = useState(defaults.join('\n'));
  const [scale, setScale] = useState('3');
  const [width, setWidth] = useState('3456');
  const [height, setHeight] = useState('128');
  const [copied, setCopied] = useState(false);

  const path =
    '/ticker?' +
    new URLSearchParams({
      symbols: symbols
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .join(','),
      scale,
      width,
      height,
    }).toString();

  const copyUrl = async () => {
    const url = window.location.origin + path;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      window.prompt('Copy LED display URL', url);
    }
  };

  return (
    <main>
      <h1>Live Market Ticker</h1>

      <p>
        TradingView Live Market Display
      </p>

      <label>
        Trading Symbols

        <textarea
          value={symbols}
          rows={10}
          onChange={(e) => setSymbols(e.target.value)}
        />
      </label>

      <label>
        LED Screen Width

        <select
          value={width}
          onChange={(e) => setWidth(e.target.value)}
        >
          <option value="1536">1536 px</option>
          <option value="1920">1920 px</option>
          <option value="2560">2560 px</option>
          <option value="3456">3456 px</option>
          <option value="3840">3840 px</option>
        </select>
      </label>

      <label>
        LED Screen Height

        <select
          value={height}
          onChange={(e) => setHeight(e.target.value)}
        >
          <option value="64">64 px</option>
          <option value="96">96 px</option>
          <option value="128">128 px</option>
          <option value="192">192 px</option>
          <option value="256">256 px</option>
          <option value="384">384 px</option>
          <option value="512">512 px</option>
        </select>
      </label>

      <label>
        Ticker Size: {scale}x

        <input
          type="range"
          min="1"
          max="5"
          step="0.1"
          value={scale}
          onChange={(e) => setScale(e.target.value)}
          style={{ width: '100%' }}
        />
      </label>

      <p>
        Resolution: {width} × {height}
      </p>

      <p>
        <a
          href={path}
          target="_blank"
          rel="noreferrer"
        >
          Open LED Display
        </a>

        {' '}

        <button onClick={copyUrl}>
          {copied ? 'URL Copied!' : 'Copy Display URL'}
        </button>
      </p>

      <h2>Live Ticker Preview</h2>

      <div
        style={{
          width: '100%',
          background: '#000',
          overflow: 'hidden',
          borderRadius: '6px',
        }}
      >
        <iframe
          title="Live Market Ticker"
          src={path}
          style={{
            width: '100%',
            height: `${height}px`,
            border: 'none',
            display: 'block',
            background: '#000',
          }}
        />
      </div>

      <p>
        Market data provided by TradingView.
        Availability and delays depend on the market.
      </p>
    </main>
  );
}
