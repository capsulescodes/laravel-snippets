package sandbox

type Form struct {
	PostIDs  []int64
	TagIDs   []int64
	RoleIDs  []int64
	Body     string
	Slug     string
	Name     string
	Email    string
	Password string
	Remember bool
	Phone    string
}
