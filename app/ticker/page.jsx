
// 'use client';

// import {
//   useEffect,
//   useRef,
//   useState,
//   Suspense,
// } from 'react';

// import { useSearchParams } from 'next/navigation';
// import { defaults } from '../symbols';

// function TickerDisplay() {
//   const params = useSearchParams();
//   const containerRef = useRef(null);

//   const [widgetHeight, setWidgetHeight] = useState(72);

//   // LED screen configuration
//   const width = Math.min(
//     7680,
//     Math.max(320, Number(params.get('width')) || 3456)
//   );

//   const height = Math.min(
//     1024,
//     Math.max(32, Number(params.get('height')) || 128)
//   );

//   const requestedScale = Math.min(
//     5,
//     Math.max(0.5, Number(params.get('scale')) || 3)
//   );

//   // Prevent the complete widget from being clipped
//   const scale = Math.min(
//     requestedScale,
//     height / widgetHeight
//   );

//   const symbolsParam =
//     params.get('symbols') || defaults.join(',');

//   useEffect(() => {
//     const container = containerRef.current;

//     if (!container) return;

//     container.innerHTML = '';

//     const symbols = symbolsParam
//       .split(/[,\n]/)
//       .map((symbol) => symbol.trim())
//       .filter(Boolean)
//       .slice(0, 30)
//       .map((symbol) => ({
//         proName: symbol,
//         title: symbol.split(':').pop(),
//       }));

//     // TradingView widget wrapper
//     const wrapper = document.createElement('div');

//     wrapper.className =
//       'tradingview-widget-container';

//     wrapper.style.width = '100%';

//     // TradingView widget
//     const widget = document.createElement('div');

//     widget.className =
//       'tradingview-widget-container__widget';

//     wrapper.appendChild(widget);

//     // Required TradingView attribution
//     const copyright = document.createElement('div');

//     copyright.className =
//       'tradingview-widget-copyright';

//     const link = document.createElement('a');

//     link.href = 'https://www.tradingview.com/';
//     link.target = '_blank';
//     link.rel = 'noopener noreferrer';
//     link.textContent = 'Market data by TradingView';
//     link.style.color = '#9ca3af';
//     link.style.fontSize = '11px';

//     copyright.appendChild(link);
//     wrapper.appendChild(copyright);

//     // Load official TradingView script
//     const script = document.createElement('script');

//     script.type = 'text/javascript';

//     script.src =
//       'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';

//     script.async = true;

//     script.innerHTML = JSON.stringify({
//       symbols: symbols,
//       showSymbolLogo: true,
//       isTransparent: true,
//       displayMode: 'regular',
//       colorTheme: 'dark',
//       locale: 'en',
//     });

//     wrapper.appendChild(script);
//     container.appendChild(wrapper);

//     // Measure actual widget height
//     const measureHeight = () => {
//       const actualHeight = wrapper.offsetHeight;

//       if (actualHeight > 30) {
//         setWidgetHeight(actualHeight);
//       }
//     };

//     const observer = new ResizeObserver(measureHeight);

//     observer.observe(wrapper);

//     script.onload = measureHeight;

//     measureHeight();

//     return () => {
//       observer.disconnect();
//       container.innerHTML = '';
//     };
//   }, [symbolsParam]);

//   return (
//     <>
//       <style jsx global>{`
//         html,
//         body {
//           margin: 0 !important;
//           padding: 0 !important;
//           background: #000000 !important;
//           overflow: hidden !important;
//           width: 100%;
//           height: 100%;
//         }

//         * {
//           box-sizing: border-box;
//         }

//         .led-screen {
//           position: fixed;
//           top: 0;
//           left: 0;
//           background: #000000;
//           overflow: hidden;
//           display: flex;
//           align-items: center;
//           justify-content: flex-start;
//         }

//         .led-widget {
//           flex-shrink: 0;
//           transform-origin: left center;
//           margin: 0;
//           padding: 0;
//         }

//         .tradingview-widget-container {
//           margin: 0 !important;
//           padding: 0 !important;
//           background: transparent !important;
//         }

//         .tradingview-widget-container__widget {
//           width: 100% !important;
//         }

//         .tradingview-widget-container iframe {
//           width: 100% !important;
//           border: none !important;
//           display: block !important;
//         }

//         .tradingview-widget-copyright {
//           margin: 0;
//           padding: 0 4px;
//           line-height: 13px;
//         }
//       `}</style>

//       <div
//         className="led-screen"
//         style={{
//           width: `min(${width}px, 100vw)`,
//           height: `${height}px`,
//         }}
//       >
//         <div
//           className="led-widget"
//           style={{
//             width: `min(${width / scale}px, ${100 / scale}vw)`,
//             transform: `scale(${scale})`,
//           }}
//         >
//           <div ref={containerRef} />
//         </div>
//       </div>
//     </>
//   );
// }

// export default function TickerPage() {
//   return (
//     <Suspense
//       fallback={
//         <div
//           style={{
//             background: '#000',
//             width: '100vw',
//             height: '100vh',
//           }}
//         />
//       }
//     >
//       <TickerDisplay />
//     </Suspense>
//   );
// }



'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  Suspense,
} from 'react';

import { useSearchParams } from 'next/navigation';
import { defaults } from '../symbols';

function TickerDisplay() {
  const params = useSearchParams();
  const containerRef = useRef(null);

  const [groupIndex, setGroupIndex] = useState(0);
  const [widgetHeight, setWidgetHeight] = useState(72);

  // LED screen dimensions
  const width = Math.min(
    7680,
    Math.max(320, Number(params.get('width')) || 3456)
  );

  const height = Math.min(
    512,
    Math.max(64, Number(params.get('height')) || 128)
  );

  const requestedScale = Math.min(
    5,
    Math.max(1, Number(params.get('scale')) || 3)
  );

  const scale = Math.min(
    requestedScale,
    height / widgetHeight
  );

  // Instruments per group
  const groupSize = Math.min(
    15,
    Math.max(1, Math.floor(Number(params.get('batch')) || 10))
  );

  // Group rotation time in seconds
  const rotationSeconds = Math.min(
    300,
    Math.max(30, Number(params.get('rotate')) || 60)
  );

  const symbolsParam =
    params.get('symbols') || defaults.join(',');

  // Load all unique symbols
  const allSymbols = useMemo(() => {
    const values = [
      ...new Set(
        symbolsParam
          .split(/[,\n]/)
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
      ),
    ];

    return values.length ? values : defaults;
  }, [symbolsParam]);

  // Divide symbols into groups
  const groups = useMemo(() => {
    const result = [];

    for (
      let i = 0;
      i < allSymbols.length;
      i += groupSize
    ) {
      result.push(
        allSymbols.slice(i, i + groupSize)
      );
    }

    return result;
  }, [allSymbols, groupSize]);

  // Reset rotation when configuration changes
  useEffect(() => {
    setGroupIndex(0);
  }, [groups]);

  // Automatically rotate through all groups
  useEffect(() => {
    if (groups.length <= 1) return;

    const interval = setInterval(() => {
      setGroupIndex(
        (previous) => (previous + 1) % groups.length
      );
    }, rotationSeconds * 1000);

    return () => clearInterval(interval);
  }, [groups, rotationSeconds]);

  const activeGroup =
    groups[groupIndex % groups.length] || [];

  // Friendly market names
  const names = {
    'OANDA:XAUUSD': 'GOLD',
    'COMEX:GC1!': 'GOLD FUTURES',
    'OANDA:XAGUSD': 'SILVER',
    'COMEX:SI1!': 'SILVER FUTURES',
    'OANDA:XPTUSD': 'PLATINUM',
    'OANDA:XPDUSD': 'PALLADIUM',

    'TVC:DJI': 'DOW JONES',
    'TVC:SPX': 'S&P 500',
    'NASDAQ:NDX': 'NASDAQ 100',
    'NASDAQ:IXIC': 'NASDAQ',
    'OANDA:NAS100USD': 'NASDAQ 100',
    'OANDA:US30USD': 'DOW JONES',

    'NYMEX:CL1!': 'CRUDE OIL',
    'ICEEUR:BRN1!': 'BRENT OIL',
    'NYMEX:NG1!': 'NATURAL GAS',
    'COMEX:HG1!': 'COPPER',

    'NASDAQ:AAPL': 'APPLE',
    'NASDAQ:NVDA': 'NVIDIA',
    'NASDAQ:TSLA': 'TESLA',
    'NASDAQ:MSFT': 'MICROSOFT',
    'NASDAQ:AMZN': 'AMAZON',
    'NASDAQ:GOOGL': 'GOOGLE',
    'NASDAQ:META': 'META',

    'TVC:DXY': 'US DOLLAR INDEX',
    'TVC:US10Y': 'US 10Y BOND',
  };

  useEffect(() => {
    const container = containerRef.current;

    if (!container || !activeGroup.length) return;

    container.innerHTML = '';

    const symbols = activeGroup.map((symbol) => ({
      proName: symbol,
      title: names[symbol] || symbol.split(':').pop(),
    }));

    const wrapper = document.createElement('div');

    wrapper.className =
      'tradingview-widget-container';

    wrapper.style.width = '100%';

    const widget = document.createElement('div');

    widget.className =
      'tradingview-widget-container__widget';

    wrapper.appendChild(widget);

    // TradingView attribution
    const copyright = document.createElement('div');

    copyright.className =
      'tradingview-widget-copyright';

    const link = document.createElement('a');

    link.href = 'https://www.tradingview.com/';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Market data by TradingView';

    copyright.appendChild(link);
    wrapper.appendChild(copyright);

    // Official TradingView ticker widget
    const script = document.createElement('script');

    script.type = 'text/javascript';

    script.src =
      'https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js';

    script.async = true;

    script.textContent = JSON.stringify({
      symbols,
      showSymbolLogo: true,
      isTransparent: true,
      displayMode: 'regular',
      colorTheme: 'dark',
      locale: 'en',
    });

    wrapper.appendChild(script);
    container.appendChild(wrapper);

    const measureHeight = () => {
      const actualHeight = wrapper.offsetHeight;

      if (actualHeight > 30) {
        setWidgetHeight(actualHeight);
      }
    };

    let observer;

    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measureHeight);
      observer.observe(wrapper);
    }

    script.onload = measureHeight;

    measureHeight();

    return () => {
      observer?.disconnect();
      script.onload = null;
      container.innerHTML = '';
    };
  }, [activeGroup]);

  return (
    <>
      <style jsx global>{`
        html,
        body {
          width: 100%;
          height: 100%;
          margin: 0 !important;
          padding: 0 !important;
          background: #000 !important;
          overflow: hidden !important;
        }

        * {
          box-sizing: border-box;
        }

        .led-screen {
          position: fixed;
          top: 0;
          left: 0;
          overflow: hidden;
          background: #000;
          display: flex;
          align-items: center;
          justify-content: flex-start;
        }

        .led-widget {
          flex-shrink: 0;
          transform-origin: left center;
          padding: 0;
          margin: 0;
        }

        .tradingview-widget-container {
          padding: 0 !important;
          margin: 0 !important;
          background: transparent !important;
        }

        .tradingview-widget-container__widget {
          width: 100% !important;
        }

        .tradingview-widget-container iframe {
          border: 0 !important;
          width: 100% !important;
          display: block !important;
        }

        .tradingview-widget-copyright {
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 13px;
          margin: 0;
          padding: 0 4px;
        }

        .tradingview-widget-copyright a {
          color: #9ca3af;
          text-decoration: none;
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
