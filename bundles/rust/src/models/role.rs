use laravel::model::{BelongsToMany, Faker, IntoCreate, create, factory, model};

use crate::models::{Membership, User};

#[model]
pub struct Role {
    pub id: i64,
    pub name: String,

    #[belongs_to_many]
    pub users: BelongsToMany<User, Membership>,
}

#[factory(Role)]
pub struct RoleFactory;

impl RoleFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Role> {
        create!(Role { name: fake.word() })
    }
}
