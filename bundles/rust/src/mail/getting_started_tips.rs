use laravel::mail::{Mailable, Message};

pub struct GettingStartedTips {
    pub name: String,
}

impl Mailable for GettingStartedTips {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Message::new().subject("Getting started tips").text(format!("{}, create a first project.", self.name)))
    }
}
