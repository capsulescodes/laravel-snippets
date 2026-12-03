package workflows

var All = []any{
	OnboardUser{},
	ApproveExpense{},
	ApproveLargeExpense{},
	Checkout{},
	ChargeOrder{},
}
