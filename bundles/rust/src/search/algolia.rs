use laravel::search::{Document, Engine, Hits, Index, Search};
use serde_json::Value;

pub struct Algolia {
    pub app_id: String,
}

impl Engine for Algolia {
    async fn upsert(&self, index: &Index, documents: &[Document]) -> laravel::Result<()> {
        todo!()
    }

    async fn delete(&self, index: &Index, keys: &[Value]) -> laravel::Result<()> {
        todo!()
    }

    async fn search(&self, index: &Index, search: &Search) -> laravel::Result<Hits> {
        todo!()
    }

    async fn flush(&self, index: &Index) -> laravel::Result<()> {
        todo!()
    }

    async fn sync_index(&self, index: &Index) -> laravel::Result<()> {
        todo!()
    }

    async fn delete_index(&self, name: &str) -> laravel::Result<bool> {
        todo!()
    }
}
