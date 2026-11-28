
'use client';

import { useState } from 'react';
import { defaults } from './symbols';

export default function Home() {
  const [symbols, setSymbols] = useState(defaults.join('\n'));
  const [scale, setScale] = useState('2.5');
  const [width, setWidth] = useState('1536');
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

  const copyDisplayUrl = async () => {
    try {
      await navigator.clipboard.writeText(
        window.location.origin + path
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      window.prompt(
        'Copy display URL:',
        window.location.origin + path
      );
    }
  };

  return (
    <main>
      <h1>Live Market Ticker</h1>

      <p>
        Official TradingView market widget. Market availability
        and delay depend on the provider.
      </p>

      <label>
        Symbols (one per line)

        <textarea
          value={symbols}
          onChange={(e) => setSymbols(e.target.value)}
          rows={10}
        />
      </label>

      <label>
        LED Width

        <select
          value={width}
          onChange={(e) => setWidth(e.target.value)}
        >
          <option value="1024">1024 px</option>
          <option value="1280">1280 px</option>
          <option value="1536">1536 px</option>
          <option value="1920">1920 px</option>
          <option value="2560">2560 px</option>
          <option value="3456">3456 px</option>
          <option value="3840">3840 px</option>
        </select>
      </label>

      <label>
        LED Height

        <select
          value={height}
          onChange={(e) => setHeight(e.target.value)}
        >
          <option value="64">64 px</option>
          <option value="96">96 px</option>
          <option value="128">128 px</option>
          <option value="160">160 px</option>
          <option value="192">192 px</option>
          <option value="256">256 px</option>
          <option value="320">320 px</option>
          <option value="384">384 px</option>
          <option value="512">512 px</option>
        </select>
      </label>

      <label>
        Widget Scale

        <select
          value={scale}
          onChange={(e) => setScale(e.target.value)}
        >
          <option value="1">1x</option>
          <option value="1.25">1.25x</option>
          <option value="1.5">1.5x</option>
          <option value="1.75">1.75x</option>
          <option value="2">2x</option>
          <option value="2.25">2.25x</option>
          <option value="2.5">2.5x</option>
          <option value="2.75">2.75x</option>
          <option value="3">3x</option>
          <option value="3.5">3.5x</option>
          <option value="4">4x</option>
          <option value="4.5">4.5x</option>
          <option value="5">5x</option>
        </select>
      </label>

      <p>
        <a
          href={path}
          target="_blank"
          rel="noreferrer"
        >
          Open LED Display
        </a>

        {' '}

        <button onClick={copyDisplayUrl}>
          {copied ? 'URL Copied!' : 'Copy Display URL'}
        </button>
      </p>

      <h2>Live Preview</h2>

      <p>
        Resolution: {width} × {height} px |
        Scale: {scale}x
      </p>

      <div
        style={{
          width: '100%',
          backgroundColor: '#000',
          overflow: 'hidden',
          borderRadius: '6px',
        }}
      >
        <iframe
          title="Live Ticker Preview"
          src={path}
          style={{
            width: '100%',
            height: `${height}px`,
            border: 'none',
            display: 'block',
            backgroundColor: '#000',
          }}
        />
      </div>

      <p>
        TradingView controls scrolling, prices and branding.
        No simulated quotes are used.
      </p>
    </main>
  );
}
