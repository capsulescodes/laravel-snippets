use laravel::model::create;
use laravel::prelude::*;
use laravel::queue;

use crate::jobs::{ImportCsv, ImportFinished};
use crate::models::Import;

pub async fn store() -> laravel::Result<Redirect> {
    let import = create!(Import { total_rows: 300 }).await?;
    let import_id = import.id;

    let batch_id = queue::batch([
        ImportCsv { import_id, rows: 1..=100 },
        ImportCsv { import_id, rows: 101..=200 },
        ImportCsv { import_id, rows: 201..=300 },
    ])
    .name("Import CSV")
    .then(ImportFinished { import_id })
    .catch(ImportFinished { import_id })
    .await?;

    Ok(Redirect::to(format!("/imports/{import_id}/batches/{batch_id}")))
}
