use laravel::queue::{Attempt, Queueable, job};

use crate::jobs::TranscribePodcast;
use crate::models::Podcast;

#[derive(Queueable)]
pub struct ProcessPodcast {
    pub podcast: Podcast,
}

#[job]
impl ProcessPodcast {
    async fn handle(self, attempt: &Attempt) -> laravel::Result<()> {
        attempt.prepend_to_chain(TranscribePodcast { podcast_id: self.podcast.id });

        Ok(())
    }
}
