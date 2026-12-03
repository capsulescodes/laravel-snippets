use laravel::auth::{Authenticatable, MustVerifyEmail, RememberToken};
use laravel::db;
use laravel::hash::PasswordHash;
use laravel::mail::Address;
use laravel::model::{BelongsToMany, Faker, HasMany, HasOne, IntoCreate, create, factory, model};
use laravel::notification::{ReceivesMail, ReceivesSms};
use laravel::sms::PhoneNumber;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Membership, Order, Post, Profile, Role};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize, db::Json)]
pub struct Preferences {
    pub theme: String,
    pub notifications: bool,
}

#[model]
#[derive(Authenticatable, MustVerifyEmail)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    #[default]
    pub votes: i64,
    #[default]
    pub active: bool,
    pub bio: Option<String>,
    #[default]
    pub preferences: Preferences,
    #[default]
    pub banned: bool,
    #[default]
    pub is_admin: bool,
    #[default]
    pub is_premium: bool,
    #[default]
    pub is_staff: bool,
    pub country: Option<String>,
    #[default]
    pub team_id: i64,
    pub phone: Option<String>,
    #[serde(skip)]
    pub github_token: Option<String>,
    #[serde(skip)]
    pub api_token: Option<String>,
    pub slack_id: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub posts: HasMany<Post>,
    #[has_many(filter = !Post::published_at.is_null())]
    pub published_posts: HasMany<Post>,
    #[has_one]
    pub profile: HasOne<Option<Profile>>,
    #[has_many]
    pub orders: HasMany<Order>,
    #[has_one(latest_of_many)]
    pub latest_order: HasOne<Option<Order>>,
    #[belongs_to_many]
    pub roles: BelongsToMany<Role, Membership>,
    #[belongs_to_many(filter = Membership::level.eq("admin"))]
    pub admin_roles: BelongsToMany<Role, Membership>,
}

#[cfg(not(feature = "items"))]
impl From<&User> for Address {
    fn from(user: &User) -> Self {
        Address::new(&user.email).with_name(&user.name)
    }
}

impl ReceivesMail for User {
    fn mail_address(&self) -> Option<Address> {
        Some(Address::new(&self.email).with_name(&self.name))
    }
}

impl ReceivesSms for User {
    fn sms_number(&self) -> Option<PhoneNumber> {
        self.phone.as_deref().map(PhoneNumber::new)
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
