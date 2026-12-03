use async_trait::async_trait;
use laravel::config::Section;
use laravel::http::client;
use serde::Deserialize;

use crate::services::geocoder::{Coordinates, Geocoder};

#[derive(Clone, Section)]
pub struct MapboxConfig {
    #[env("MAPBOX_TOKEN", required)]
    pub token: String,
}

pub struct Mapbox {
    token: String,
}

#[derive(Deserialize)]
struct Place {
    latitude: f64,
    longitude: f64,
}

impl Mapbox {
    pub fn new(token: &str) -> Self {
        Self { token: token.to_owned() }
    }
}

#[async_trait]
impl Geocoder for Mapbox {
    async fn locate(&self, address: &str) -> laravel::Result<Coordinates> {
        let place: Place = client::get("https://api.mapbox.com/search/geocode/v6/forward")
            .query([("q", address), ("access_token", &self.token)])
            .await?
            .json()?;

        Ok(Coordinates { latitude: place.latitude, longitude: place.longitude })
    }
}
