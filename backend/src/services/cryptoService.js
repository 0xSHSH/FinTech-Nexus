import { env } from '../config/env.js';

// Stable base prices for realistic mock market data.
const BASE = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', price: 64210, holdings: 0.42 },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', price: 3420, holdings: 3.1 },
  { id: 'solana', symbol: 'SOL', name: 'Solana', price: 146.5, holdings: 22 },
  { id: 'cardano', symbol: 'ADA', name: 'Cardano', price: 0.46, holdings: 1500 },
  { id: 'polkadot', symbol: 'DOT', name: 'Polkadot', price: 6.85, holdings: 80 },
  { id: 'chainlink', symbol: 'LINK', name: 'Chainlink', price: 14.2, holdings: 60 },
];

// Deterministic-ish daily variance so the UI feels alive without an API key.
function jitter(seed) {
  const x = Math.sin(seed + Date.now() / 8.64e7) * 10000;
  return (x - Math.floor(x)) * 2 - 1; // -1..1
}

function buildMockMarket() {
  return BASE.map((c, i) => {
    const change = +(jitter(i) * 6).toFixed(2); // % 24h
    const price = +(c.price * (1 + change / 100)).toFixed(2);
    const spark = Array.from({ length: 24 }, (_, h) =>
      +(price * (1 + jitter(i + h) * 0.04)).toFixed(2)
    );
    return {
      id: c.id,
      symbol: c.symbol,
      name: c.name,
      price,
      change24h: change,
      marketCap: Math.round(price * (c.id === 'bitcoin' ? 19.7e6 : 1.2e8)),
      holdings: c.holdings,
      value: +(price * c.holdings).toFixed(2),
      sparkline: spark,
    };
  });
}

export async function getMarket() {
  // If a custom provider URL is configured, try it; otherwise serve mock data.
  if (env.cryptoApiUrl) {
    try {
      const res = await fetch(env.cryptoApiUrl, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = await res.json();
        return { source: 'live', coins: data };
      }
    } catch {
      // fall through to mock
    }
  }
  return { source: 'mock', coins: buildMockMarket() };
}

export function buildPortfolio(coins) {
  const total = coins.reduce((s, c) => s + c.value, 0);
  const allocation = coins
    .map((c) => ({ symbol: c.symbol, name: c.name, value: c.value, pct: total ? +((c.value / total) * 100).toFixed(1) : 0 }))
    .sort((a, b) => b.value - a.value);
  return { total: +total.toFixed(2), allocation };
}
