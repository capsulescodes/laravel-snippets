#![allow(unused, dead_code)]

extern crate self as app;

pub mod actions;
pub mod application;
pub mod cache;
pub mod config;
pub mod console;
pub mod errors;
pub mod events;
pub mod features;
pub mod guards;
pub mod handlers;
pub mod http;
pub mod jobs;
pub mod listeners;
pub mod mail;
pub mod models;
pub mod notifications;
pub mod policies;
pub mod prelude;
pub mod reports;
pub mod routes;
pub mod rules;
pub mod sandbox;
pub mod search;
pub mod seeders;
pub mod services;
pub mod snippets;
pub mod testing;
pub mod workflows;

pub use application::configure;
