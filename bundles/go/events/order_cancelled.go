package events

type OrderCancelled struct {
	OrderID int64 `json:"order_id"`
}
