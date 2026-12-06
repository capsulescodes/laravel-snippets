<?php

declare( strict_types=1 );

namespace App\Services;

use App\Renderers\BlockQuote;
use App\Renderers\SnippetCode;
use Illuminate\Support\Arr;
use League\CommonMark\Environment\Environment;
use League\CommonMark\Extension\Attributes\AttributesExtension;
use League\CommonMark\Extension\CommonMark\CommonMarkCoreExtension;
use League\CommonMark\Extension\CommonMark\Node\Block;
use League\CommonMark\Extension\CommonMark\Node\Block\FencedCode;
use League\CommonMark\Extension\Table\TableExtension;
use League\CommonMark\Parser\MarkdownParser;
use League\CommonMark\Renderer\HtmlRenderer;


final class Markdown
{
	private readonly Torchlight $torchlight;

	public function __construct( Torchlight $torchlight )
	{
		$this->torchlight = $torchlight;
	}

	public function render( string $markdown, string $language ) : array
	{
		$docs = config( "docs.languages.{$language}" );

		$base = "/{$language}/docs";

		$images = "https://raw.githubusercontent.com/{$docs[ 'repository' ]}/{$docs[ 'branch' ]}/{$docs[ 'directory' ]}/images/";

		$markdown = str_replace( '](/docs/{{version}}/', "]({$base}/", $markdown );
		$markdown = str_replace( '{{version}}', $docs[ 'version' ], $markdown );
		$markdown = preg_replace( '/\]\(([a-z0-9\-]+)\.md(#[^)]*)?\)/', "]({$base}/$1$2)", $markdown );
		$markdown = str_replace( '](images/', "]({$images}", $markdown );

		$snippetRenderer = new SnippetCode();

		$environment = ( new Environment( [ 'table' => [ 'wrap' => [ 'enabled' => true, 'attributes' => [ 'class' => 'table-wrapper' ] ] ] ] ) )
			->addExtension( new CommonMarkCoreExtension() )
			->addExtension( new AttributesExtension() )
			->addExtension( new TableExtension() )
			->addRenderer( FencedCode::class, $snippetRenderer )
			->addRenderer( Block\BlockQuote::class, new BlockQuote() );

		$document = ( new MarkdownParser( $environment ) )->parse( $markdown );

		$missing = [];

		foreach( $document->iterator() as $node )
		{
			if( ! $node instanceof FencedCode ) continue;

			$language = $node->getInfoWords()[ 0 ] ?: 'text';
			$source = $node->getLiteral();

			foreach( config( 'docs.torchlight.themes' ) as $theme )
			{
				$id = $this->torchlight->id( $language, $theme, $source );
				$cached = $this->torchlight->read( $id );

				if( $cached !== null && ( $cached[ 'id' ] ?? null ) === $id )
				{
					$node->data->set( "torchlight/{$theme}", $cached );

					continue;
				}

				$missing[ $id ] = [ 'id' => $id, 'language' => $language, 'theme' => $theme, 'code' => $source, 'node' => $node ];
			}
		}

		foreach( array_chunk( $missing, 100 ) as $chunk )
		{
			$blocks = $this->torchlight->fetch( array_map( static fn( array $block ) : array => Arr::except( $block, 'node' ), $chunk ) );

			foreach( $blocks as $block )
			{
				if( ! is_array( $block ) || ! isset( $missing[ $block[ 'id' ] ?? '' ] ) ) continue;

				$this->torchlight->write( $block[ 'id' ], $block );
			}
		}

		foreach( $missing as $id => $entry )
		{
			$entry[ 'node' ]->data->set( "torchlight/{$entry[ 'theme' ]}", $this->torchlight->read( $id ) );
		}

		$body = ( new HtmlRenderer( $environment ) )->renderDocument( $document )->getContent();

		$body = preg_replace( '#<p><a name="([^"]+)"></a></p>\s*<(h[2-6])([^>]*)>(.*?)</\2>#s', '<$2 id="$1"$3><a href="#$1">$4</a></$2>', $body );

		return [
			'body' => $body,
			'snippets' => $snippetRenderer->snippets
		];
	}
}
