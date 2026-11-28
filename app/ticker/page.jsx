
'use client';

import {
  useEffect,
  useRef,
  useState,
  Suspense,
} from 'react';

import { useSearchParams } from 'next/navigation';
import { defaults } from '../symbols';

function TickerDisplay() {
  const params = useSearchParams();
  const containerRef = useRef(null);

  const [widgetHeight, setWidgetHeight] = useState(72);

  // LED screen configuration
  const width = Math.min(
    7680,
    Math.max(320, Number(params.get('width')) || 3456)
  );

  const height = Math.min(
    1024,
    Math.max(32, Number(params.get('height')) || 128)
  );

  const requestedScale = Math.min(
    5,
    Math.max(0.5, Number(params.get('scale')) || 3)
  );

  // Prevent the complete widget from being clipped
  const scale = Math.min(
    requestedScale,
    height / widgetHeight
  );

  const symbolsParam =
    params.get('symbols') || defaults.join(',');

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    container.innerHTML = '';

    const symbols = symbolsParam
      .split(/[,\n]/)
      .map((symbol) => symbol.trim())
      .filter(Boolean)
      .slice(0, 30)
      .map((symbol) => ({
        proName: symbol,
        title: symbol.split(':').pop(),
      }));

    // TradingView widget wrapper
    const wrapper = document.createElement('div');

    wrapper.className =
      'tradingview-widget-container';

    wrapper.style.width = '100%';

    // TradingView widget
    const widget = document.createElement('div');

    widget.className =
      'tradingview-widget-container__widget';

    wrapper.appendChild(widget);

    // Required TradingView attribution
    const copyright = document.createElement('div');

    copyright.className =
      'tradingview-widget-copyright';

    const link = document.createElement('a');

    link.href = 'https://www.tradingview.com/';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Market data by TradingView';
    link.style.color = '#9ca3af';
    link.style.fontSize = '11px';

    copyright.appendChild(link);
    wrapper.appendChild(copyright);

    // Load official TradingView script
    const script = document.createElement('script');

    script.type = 'text/javascript';

    script.src =
      'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';

    script.async = true;

    script.innerHTML = JSON.stringify({
      symbols: symbols,
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: 'regular',
      colorTheme: 'dark',
      locale: 'en',
    });

    wrapper.appendChild(script);
    container.appendChild(wrapper);

    // Measure actual widget height
    const measureHeight = () => {
      const actualHeight = wrapper.offsetHeight;

      if (actualHeight > 30) {
        setWidgetHeight(actualHeight);
      }
    };

    const observer = new ResizeObserver(measureHeight);

    observer.observe(wrapper);

    script.onload = measureHeight;

    measureHeight();

    return () => {
      observer.disconnect();
      container.innerHTML = '';
    };
  }, [symbolsParam]);

  return (
    <>
      <style jsx global>{`
        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: #000000 !important;
          overflow: hidden !important;
          width: 100%;
          height: 100%;
        }

        * {
          box-sizing: border-box;
        }

        .led-screen {
          position: fixed;
          top: 0;
          left: 0;
          background: #000000;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }

        .led-widget {
          flex-shrink: 0;
          transform-origin: left center;
          margin: 0;
          padding: 0;
        }

        .tradingview-widget-container {
          margin: 0 !important;
          padding: 0 !important;
          background: transparent !important;
        }

        .tradingview-widget-container__widget {
          width: 100% !important;
        }

        .tradingview-widget-container iframe {
          width: 100% !important;
          border: none !important;
          display: block !important;
        }

        .tradingview-widget-copyright {
          margin: 0;
          padding: 0 4px;
          line-height: 13px;
        }
      `}</style>

      <div
        className="led-screen"
        style={{
          width: `min(${width}px, 100vw)`,
          height: `${height}px`,
        }}
      >
        <div
          className="led-widget"
          style={{
            width: `min(${width / scale}px, ${100 / scale}vw)`,
            transform: `scale(${scale})`,
          }}
        >
          <div ref={containerRef} />
        </div>
      </div>
    </>
  );
}

export default function TickerPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            background: '#000',
            width: '100vw',
            height: '100vh',
          }}
        />
      }
    >
      <TickerDisplay />
    </Suspense>
  );
}
