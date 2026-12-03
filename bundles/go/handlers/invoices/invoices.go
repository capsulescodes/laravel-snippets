package invoices

import (
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	invoices, err := model.Query[models.Invoice]().Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(invoices)
}

func Download(r *web.Request) *web.Response {
	invoice, err := model.FromRoute[models.Invoice](r, "invoice")
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(invoice)
}

func Pay(r *web.Request) *web.Response {
	return web.Back()
}
