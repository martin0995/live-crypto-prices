'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import type { QueryApiResponse, QueryApiSuccess } from '@/lib/types';

function formatAbs(iso: string) {
	return new Intl.DateTimeFormat(undefined, {
		year: 'numeric',
		month: 'short',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false,
		timeZoneName: 'short',
	}).format(new Date(iso));
}
function formatRel(iso: string) {
	const d = new Date(iso).getTime(),
		now = Date.now();
	const mins = Math.max(0, Math.round((now - d) / 60000));
	if (mins < 60) return `${mins} min ago`;
	const h = Math.round(mins / 60);
	if (h < 48) return `${h} h ago`;
	return `${Math.round(h / 24)} d ago`;
}

export function PriceCard(props: { slug: string; title: string; quote: string; pollMs?: number }) {
	const { slug, title, quote, pollMs = 30_000 } = props;
	const [data, setData] = useState<QueryApiSuccess | null>(null);
	const [err, setErr] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const inFlight = useRef(false);

	const fetchOnce = useCallback(async () => {
		if (inFlight.current) return;
		inFlight.current = true;
		setLoading(true);
		try {
			const r = await fetch(`/api/queries/${slug}`, { cache: 'no-store' });
			const j: QueryApiResponse = await r.json();
			if (!j.ok) setErr(j.error);
			else {
				setErr(null);
				setData(j);
			}
		} catch (e: unknown) {
			setErr(e instanceof Error ? e.message : String(e));
		} finally {
			setLoading(false);
			inFlight.current = false;
		}
	}, [slug]);

	useEffect(() => {
		fetchOnce();
		const t = setInterval(fetchOnce, pollMs);
		return () => clearInterval(t);
	}, [pollMs, fetchOnce]);

	const priceDisplay = data
		? Number(data.price).toLocaleString(undefined, {
				minimumFractionDigits: 3,
				maximumFractionDigits: 6,
		  })
		: '';

	return (
		<div className='rounded-2xl border p-5 shadow-sm'>
			<div className='text-lg font-semibold'>{title}</div>

			{data && (
				<div className='mt-3 space-y-2 text-sm'>
					<div className='text-base'>
						<span className='opacity-70'>price:</span>{' '}
						<span className='font-semibold'>
							${priceDisplay} {quote}
						</span>
						{data.stale ? (
							<span className='ml-2 rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800'>
								stale
							</span>
						) : null}
					</div>
					<div className='opacity-80'>
						<span className='opacity-70'>last price update:</span> {formatAbs(data.updatedAt)} •{' '}
						{formatRel(data.updatedAt)}
					</div>
					<div className='opacity-70'>query block: {data.blockNumber}</div>
				</div>
			)}

			{err && (
				<div className='mt-3 text-sm text-yellow-700'>
					{err} {loading ? '(updating…)' : ''}
				</div>
			)}
			{!data && loading && <div className='mt-3 text-sm opacity-70'>Loading…</div>}
		</div>
	);
}
