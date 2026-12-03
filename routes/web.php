<?php

declare( strict_types = 1 );

use App\Http\Controllers\DocsController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;


Route::get( '/{language}/report', [ ReportController::class, 'show' ] )->whereIn( 'language', array_keys( config( 'docs.languages' ) ) )->name( 'report' );
Route::get( '/{language}/data', [ ReportController::class, 'data' ] )->whereIn( 'language', array_keys( config( 'docs.languages' ) ) )->name( 'data' );
Route::get( '/{language}/docs/{version}/{page}', [ DocsController::class, 'show' ] )->whereIn( 'language', array_keys( config( 'docs.languages' ) ) )->where( 'page', '[a-z0-9\-]+' )->name( 'docs' );

Route::fallback( fn() => redirect( '/php/docs/13.x/installation' ) );
