use laravel::model::{BelongsTo, Faker, IntoCreate, MorphTo, MorphType, create, factory, model, morph};
use laravel::time::Timestamp;

use crate::models::{Post, User, Video};

#[morph]
pub enum Commentable {
    Post(Post),
    Video(Video),
}

#[model]
pub struct Comment {
    pub id: i64,
    pub post_id: i64,
    pub user_id: Option<i64>,
    pub body: String,
    #[default]
    pub approved: bool,
    pub commentable_type: Option<MorphType<Commentable>>,
    pub commentable_id: Option<i64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub post: BelongsTo<Post>,
    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
    #[morph_to]
    pub commentable: MorphTo<Option<Commentable>>,
}

#[factory(Comment)]
pub struct CommentFactory;

impl CommentFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Comment> {
        create!(Comment {
            post: Post::factory(),
            body: fake.paragraph(),
        })
    }
}
