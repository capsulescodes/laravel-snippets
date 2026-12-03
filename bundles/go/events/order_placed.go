package events

type OrderPlaced struct {
	OrderID int64
	Email   string
	Total   int64
}
