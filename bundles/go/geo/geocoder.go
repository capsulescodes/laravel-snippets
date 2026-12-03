package geo

import "context"

type Geocoder interface {
	Locate(ctx context.Context, address string) (Coordinates, error)
}
