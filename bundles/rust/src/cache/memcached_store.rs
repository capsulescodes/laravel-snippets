use std::time::Duration;

use laravel::cache::Store;

pub struct MemcachedStore {
    pub server: String,
}

impl Store for MemcachedStore {
    async fn get(&self, key: &str) -> laravel::Result<Option<String>> {
        todo!()
    }

    async fn put(&self, key: &str, value: String, ttl: Duration) -> laravel::Result<()> {
        todo!()
    }

    async fn add(&self, key: &str, value: String, ttl: Duration) -> laravel::Result<bool> {
        todo!()
    }

    async fn increment(&self, key: &str, by: i64) -> laravel::Result<Option<i64>> {
        todo!()
    }

    async fn forget(&self, key: &str) -> laravel::Result<bool> {
        todo!()
    }

    async fn flush(&self) -> laravel::Result<()> {
        todo!()
    }
}
