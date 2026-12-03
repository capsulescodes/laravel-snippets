use laravel::mail::{Mailable, Message};

use crate::models::User;

pub struct ProfileUpdated {
    pub user: User,
}

impl Mailable for ProfileUpdated {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Message::new().subject("Profile updated").text(format!("{}, your profile was updated.", self.user.name)))
    }
}
