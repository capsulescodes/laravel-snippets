use laravel::mail::{Mailable, Message};

pub struct Welcome;

impl Mailable for Welcome {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Message::new().subject("Welcome").text("Welcome to Laravel."))
    }
}
