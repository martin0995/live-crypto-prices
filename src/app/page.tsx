import { FEEDS_LIST } from '@/config/witnetFeeds';
import { PriceCard } from '@/components/PriceCard';

export default function Page() {
	return (
		<main className='mx-auto max-w-5xl p-6'>
			<h1 className='mb-4 text-2xl font-bold'>Wormhole Queries - Price Widget</h1>
			<p className='mb-6 opacity-80'>
				Minimal widget fetching Guardian-signed crypto prices.
			</p>

			<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
				{FEEDS_LIST.map((f) => (
					<PriceCard key={f.slug} slug={f.slug} title={f.title} quote={f.quote} pollMs={f.pollMs} />
				))}
			</div>
			<p className='mt-8 text-xs opacity-60'>Uses Wormhole Query SDK + Query Proxy.</p>
		</main>
	);
}
