import { getMarket, buildPortfolio } from '../services/cryptoService.js';

export async function market(req, res) {
  const { source, coins } = await getMarket();
  res.json({ source, coins });
}

export async function portfolio(req, res) {
  const { source, coins } = await getMarket();
  res.json({ source, ...buildPortfolio(coins), coins });
}
