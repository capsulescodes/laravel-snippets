use laravel::prelude::*;

pub async fn show(Params(path): Params<String>) -> String {
    format!("File {path}")
}
