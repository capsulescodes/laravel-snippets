use laravel::config::Section;

#[derive(Clone, Section)]
pub struct OpenAi {
    #[env("OPENAI_API_KEY", required)]
    pub key: String,
}
