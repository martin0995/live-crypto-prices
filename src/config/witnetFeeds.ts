export interface WitnetFeedConfig {
	slug: string; // used in URL: /api/queries/[slug]
	title: string; // card title
	quote: 'USD'; // currency label (extend as needed)
	wormholeChainId: number; // from your Supported Networks table
	rpcUrl: string; // HTTPS RPC for latest-block lookup
	router: `0x${string}`; // Witnet router (proxy) address on that chain
	feedId4: `0x${string}`; // 0x + 8 hex chars
	decimals: number; // feed decimals (e.g., 6)
	heartbeatSec: number; // for stale badge (e.g., 86400)
	pollMs?: number; // optional per-card poll interval (default 30s)
}

/** Central registry of feeds to render */
export const WITNET_FEEDS: Record<string, WitnetFeedConfig> = {
	'eth-usd-arb-sepolia': {
		slug: 'eth-usd-arb-sepolia',
		title: 'ETH/USD (Arbitrum Sepolia)',
		quote: 'USD',
		wormholeChainId: 10003,
		rpcUrl: 'https://arbitrum-sepolia.drpc.org',
		router: '0x1111AbA2164AcdC6D291b08DfB374280035E1111', // Witnet router (proxy)
		feedId4: '0x3d15f701', // ETH/USD-6
		decimals: 6,
		heartbeatSec: 86_400, // 24h
		pollMs: 30_000,
	},

	'avax-usd-avalanche': {
		slug: 'avax-usd-avalanche',
		title: 'AVAX/USD (Avalanche)',
		quote: 'USD',
		wormholeChainId: 6,
		rpcUrl: 'https://avalanche-fuji-c-chain-rpc.publicnode.com',
		router: '0x1111AbA2164AcdC6D291b08DfB374280035E1111', // Witnet router (proxy)
		feedId4: '0x356ba62f', // AVAX/USD-6
		decimals: 6,
		heartbeatSec: 86_400, // 24h
		pollMs: 30_000,
	},

	'btc-usd-avalanche': {
		slug: 'btc-usd-avalanche',
		title: 'BTC/USD (Avalanche)',
		quote: 'USD',
		wormholeChainId: 6,
		rpcUrl: 'https://avalanche-fuji-c-chain-rpc.publicnode.com',
		router: '0x1111AbA2164AcdC6D291b08DfB374280035E1111', // Witnet router (proxy)
		feedId4: '0x24beead4', // BTC/USD-6
		decimals: 6,
		heartbeatSec: 86_400, // 24h
		pollMs: 30_000,
	},

	// Add more feeds here later by just pasting a new object with the right values.
};

export const FEEDS_LIST: WitnetFeedConfig[] = Object.values(WITNET_FEEDS);
