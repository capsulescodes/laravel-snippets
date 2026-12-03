use laravel::model::model;
use laravel::notification::ReceivesSlack;
use laravel::slack::Route;
use laravel::time::Timestamp;

#[model]
pub struct Team {
    pub id: i64,
    pub name: String,
    pub slack_channel_id: Option<String>,
    #[serde(skip)]
    pub slack_bot_token: Option<String>,
    #[default]
    pub seats: i64,
    #[default]
    pub api_requests_per_minute: u32,
    #[default]
    pub projects_count: i64,
    #[default]
    pub project_limit: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl ReceivesSlack for Team {
    fn slack_route(&self) -> Option<Route> {
        self.slack_channel_id.as_deref().map(Route::channel)
    }
}
