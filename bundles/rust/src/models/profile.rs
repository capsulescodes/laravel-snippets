use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Profile {
    pub id: i64,
    pub user_id: i64,
    pub bio: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

#[factory(Profile)]
pub struct ProfileFactory;

impl ProfileFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Profile> {
        create!(Profile {
            user: User::factory(),
            bio: fake.sentence(),
        })
    }
}
