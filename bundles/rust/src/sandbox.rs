use laravel::prelude::*;
use laravel::testing::TestResponse;
use laravel::validation::Validate;

pub fn response(response: &TestResponse) -> Response {
    let status = response.status();

    if status.is_redirection() {
        return Response::new(format!("{status}\nLocation: {}", response.header("location").unwrap_or_default()));
    }

    Response::new(response.text()).with_status(status)
}

pub async fn validation<T: Validate>() -> String {
    match T::declared_rules().validate(&serde_json::Map::new()).await {
        Ok(()) => String::from("The empty input is valid."),
        Err(error) => format!("{error:#?}"),
    }
}
