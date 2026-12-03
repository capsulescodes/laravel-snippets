
const BASE = typeof location !== 'undefined' && location.pathname.startsWith( '/laravel-snippets' ) ? '/laravel-snippets' : '';

export function docsUrl( language : string, version : string, slug : string ) : string
{
	const path = `/${language}/docs/${version}/${slug}`;

	return BASE ? `${BASE}${path}/` : path;
}

export function homeUrl() : string
{
	return BASE ? `${BASE}/` : '/';
}

export function reportUrl( language : string ) : string
{
	return `${BASE}/${language}/report`;
}
