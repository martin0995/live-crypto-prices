import { NextResponse } from 'next/server';
import { WITNET_FEEDS } from '@/config/witnetFeeds';
import { encodeWitnetLatestPrice, buildEthCallRequest } from '@/lib/queries/buildRequest';
import { postQuery } from '@/lib/queries/client';
import { parseFirstEthCallResult, decodeWitnetLatestPrice } from '@/lib/queries/decode';
import { QUERY_URL, QUERIES_API_KEY } from '@/lib/config';
import type { QueryApiSuccess, QueryApiError } from '@/lib/types';

export async function GET(_: Request, { params }: { params: { slug: string } }) {
	const feed = WITNET_FEEDS[params.slug];
	if (!feed) {
		return NextResponse.json({ ok: false, error: 'Unknown feed' } satisfies QueryApiError, {
			status: 404,
		});
	}

	const t0 = Date.now();
	try {
		const data = encodeWitnetLatestPrice(feed.feedId4);

		const bytes = await buildEthCallRequest({
			rpcUrl: feed.rpcUrl,
			chainId: feed.wormholeChainId,
			to: feed.router,
			data,
		});
		const t1 = Date.now();

		const proxyResponse = await postQuery({
			queryUrl: QUERY_URL,
			apiKey: QUERIES_API_KEY,
			bytes,
			timeoutMs: 25_000,
		});
		const t2 = Date.now();

		const { chainResp, raw } = parseFirstEthCallResult(proxyResponse);
		const { price, timestampSec } = decodeWitnetLatestPrice(raw, feed.decimals);

		// Simple staleness check based on heartbeat
		const stale = feed.heartbeatSec > 0 && Date.now() / 1000 - timestampSec > feed.heartbeatSec;

		console.log(`[${feed.slug}] RPC ${t1 - t0}ms → Proxy ${t2 - t1}ms`);

		const body: QueryApiSuccess = {
			ok: true,
			blockNumber: chainResp.blockNumber.toString(),
			blockTimeMicros: chainResp.blockTime.toString(),
			price,
			decimals: feed.decimals,
			updatedAt: new Date(timestampSec * 1000).toISOString(),
			stale,
		};
		return NextResponse.json(body);
	} catch (e: unknown) {
		const message = e instanceof Error ? e.message : String(e);
		console.error(`[${feed.slug}] /api/queries error:`, message);
		const body: QueryApiError = { ok: false, error: message };
		return NextResponse.json(body, { status: 500 });
	}
}
