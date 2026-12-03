use laravel::mail;
use laravel::queue::Queueable;
use laravel::time::ToSpan;
use laravel::workflow::{Run, workflow};

use crate::mail::{GettingStartedTips, Welcome};
use crate::models::{Post, Team, User};

#[derive(Queueable)]
pub struct OnboardUser {
    pub user_id: i64,
}

#[workflow]
impl OnboardUser {
    async fn handle(self, run: &Run) -> laravel::Result<()> {
        run.step("send welcome email", self.send_welcome_email()).await?;

        run.sleep(3.days()).await?;

        if run.step("count projects", self.count_projects()).await? == 0 {
            run.step("send tips", self.send_tips()).await?;
        }

        Ok(())
    }
}

impl OnboardUser {
    pub async fn send_welcome_email(&self) -> laravel::Result<()> {
        let user = User::find_or_fail(self.user_id).await?;

        mail::to(&user.email).send(Welcome).await?;

        Ok(())
    }

    pub async fn count_projects(&self) -> laravel::Result<u64> {
        Post::query().filter(Post::user_id.eq(self.user_id)).count().await
    }

    pub async fn count_teammates(&self) -> laravel::Result<u64> {
        Team::query().count().await
    }

    pub async fn send_tips(&self) -> laravel::Result<()> {
        let user = User::find_or_fail(self.user_id).await?;

        mail::to(&user.email).send(GettingStartedTips { name: user.name }).await?;

        Ok(())
    }
}
