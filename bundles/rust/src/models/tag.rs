use laravel::model::{BelongsToMany, Faker, IntoCreate, create, factory, model};

use crate::models::Post;

#[model]
pub struct Tag {
    pub id: i64,
    pub name: String,
    #[default]
    pub featured: bool,

    #[belongs_to_many]
    pub posts: BelongsToMany<Post>,
}

#[factory(Tag)]
pub struct TagFactory;

impl TagFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Tag> {
        create!(Tag { name: fake.word() })
    }
}
