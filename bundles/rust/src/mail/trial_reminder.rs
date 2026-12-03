use laravel::mail::{Mailable, Message};

pub struct TrialReminder {
    pub name: String,
    pub day: i64,
}

impl Mailable for TrialReminder {
    fn build(&self) -> laravel::Result<Message> {
        Ok(Message::new().subject("Your trial ends soon").text(format!("{}, this is reminder {}.", self.name, self.day)))
    }
}
