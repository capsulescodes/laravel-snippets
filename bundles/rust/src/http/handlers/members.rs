use crate::models::{Team, User};

pub async fn show(team: Team, user: User) -> String {
    format!("{} in {}", user.name, team.name)
}
