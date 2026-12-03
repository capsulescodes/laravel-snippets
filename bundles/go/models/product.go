package models

type Product struct {
	ID    int64  `json:"id"`
	SKU   string `json:"sku" db:",default"`
	Name  string `json:"name"`
	Price int64  `json:"price" db:",default"`
	Stock int    `json:"stock" db:",default"`
}
