use laravel::prelude::*;

pub async fn by_category(Params(category): Params<String>) -> String {
    format!("Articles in {category}")
}
