package workflows

import (
	"context"
	"fmt"
	"log/slog"
	"time"

	"go.laravel.com/workflow"
)

type Decision string

const (
	Approved Decision = "approved"
	Rejected Decision = "rejected"
)

type ApproveExpense struct {
	ExpenseID int64 `json:"expense_id"`
}

func DecisionFor(expenseID int64) workflow.Token[Decision] {
	return workflow.Token[Decision](fmt.Sprintf("expenses.%d.decision", expenseID))
}

func (a ApproveExpense) Handle(run *workflow.Run) error {
	if err := run.Do("ask the manager", a.log("Asked the manager.")); err != nil {
		return err
	}
	decision, decided, err := run.WaitWithin(DecisionFor(a.ExpenseID), 3*24*time.Hour)
	if err != nil {
		return err
	}
	if !decided {
		return run.Do("escalate", a.log("Escalated the expense."))
	}
	if decision == Approved {
		return run.Do("pay out", a.log("Paid out the expense."))
	}

	return run.Do("notify the employee", a.log("Notified the employee."))
}

func (a ApproveExpense) log(message string) func(context.Context) error {
	return func(ctx context.Context) error {
		slog.InfoContext(ctx, message, "expense", a.ExpenseID)

		return nil
	}
}
