use laravel::model::{MorphTo, MorphType, model, morph};
use laravel::time::Timestamp;

use crate::models::{Post, Video};

#[morph]
pub enum Imageable {
    Post(Post),
    Video(Video),
}

#[model]
pub struct Image {
    pub id: i64,
    pub url: String,
    pub imageable_type: MorphType<Imageable>,
    pub imageable_id: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[morph_to]
    pub imageable: MorphTo<Imageable>,
}
