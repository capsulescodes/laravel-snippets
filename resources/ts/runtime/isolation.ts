import { ASSET_PREFIX } from '@/runtime/client';

if( ! crossOriginIsolated && 'serviceWorker' in navigator )
{
	const isControlled = navigator.serviceWorker.controller !== null;

	void navigator.serviceWorker.register( `${ASSET_PREFIX}/isolation.js` ).then( () => navigator.serviceWorker.ready ).then( () =>
	{
		if( ! isControlled ) location.reload();
	} );
}
