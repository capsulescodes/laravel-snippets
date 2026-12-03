use laravel::model::{BelongsTo, BelongsToMany, Faker, HasMany, IntoCreate, MorphOne, create, factory, model};
use laravel::search::Searchable;
use laravel::time::{Timestamp, ToSpan};

use crate::models::{Comment, Image, Tag, User};

#[model(searchable)]
pub struct Post {
    pub id: i64,
    pub user_id: i64,
    #[search]
    pub title: String,
    pub slug: Option<String>,
    pub body: Option<String>,
    #[default]
    #[search(text, filterable)]
    pub category: String,
    #[default]
    pub votes: i64,
    #[default]
    pub views: i64,
    #[default]
    #[search(filterable)]
    pub published: bool,
    pub published_at: Option<Timestamp>,
    #[default]
    pub featured: bool,
    #[search(filterable, sortable)]
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[has_many]
    pub comments: HasMany<Comment>,
    #[has_many(filter = Comment::approved.eq(true))]
    pub approved_comments: HasMany<Comment>,
    #[morph_one(Image::imageable)]
    pub image: MorphOne<Option<Image>>,
    #[belongs_to_many]
    pub tags: BelongsToMany<Tag>,
}

impl Searchable for Post {}

#[factory(Post)]
pub struct PostFactory;

impl PostFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Post> {
        create!(Post {
            user: User::factory(),
            title: fake.sentence(),
            body: fake.paragraph(),
        })
    }

    pub fn published(self) -> Self {
        self.state(|post, _| post.published_at(laravel::now()))
    }

    pub fn scheduled(self) -> Self {
        self.state(|post, fake| post.published_at(fake.future(1.week())))
    }
}
