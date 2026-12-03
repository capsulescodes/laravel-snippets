use laravel::db::seeder;
use laravel::model::create;

use crate::models::{
    Category, Comment, Deployment, Environment, Image, Invoice, Order, Photo, Podcast, Post, Priority, Product,
    Profile, Project, Role, Subscriber, Tag, Team, Ticket, User, Video,
};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let team = create!(Team { name: "Forge" }).await?;

    let user = create!(User {
        name: "Taylor Otwell",
        email: "taylor@laravel.com",
        password: "password",
        team_id: team.id,
    })
    .await?;

    create!(Profile {
        user_id: user.id,
        bio: "Creator of Laravel.",
    })
    .await?;

    let post = create!(Post {
        user_id: user.id,
        title: "Hello World",
        slug: "hello-world",
        body: "The first post.",
    })
    .await?;

    create!(Comment {
        post_id: post.id,
        user_id: user.id,
        body: "The first comment.",
        commentable: &post,
    })
    .await?;

    create!(Tag { name: "rust" }).await?;

    create!(Tag { name: "release" }).await?;

    create!(Role { name: "admin" }).await?;

    create!(Category { name: "News" }).await?;

    shop().await?;

    media().await?;

    projects().await?;

    Ok(())
}

#[seeder]
pub async fn shop() -> laravel::Result<()> {
    let user = User::find_or_fail(1).await?;

    create!(Order {
        user_id: user.id,
        total: 2500,
    })
    .await?;

    create!(Invoice {
        user_id: user.id,
        total: 12000,
    })
    .await?;

    create!(Product {
        name: "Desk lamp",
        summary: "A lamp for the desk.",
        image_url: "/images/desk-lamp.jpg",
        image_alt: "Desk lamp",
    })
    .await?;

    Ok(())
}

#[seeder]
pub async fn media() -> laravel::Result<()> {
    let post = Post::find_or_fail(1).await?;

    create!(Photo { title: "Sunset" }).await?;

    let podcast = create!(Podcast { title: "Episode 1" }).await?;

    create!(Subscriber {
        podcast_id: podcast.id,
        email: "taylor@laravel.com",
    })
    .await?;

    create!(Video { name: "Rust in 100 Seconds" }).await?;

    create!(Image {
        url: "https://example.com/hello-world.png",
        imageable: &post,
    })
    .await?;

    Ok(())
}

#[seeder]
pub async fn projects() -> laravel::Result<()> {
    create!(Ticket { priority: Priority::Urgent }).await?;

    let project = create!(Project { name: "Vapor" }).await?;

    let environment = create!(Environment {
        project_id: project.id,
        name: "production",
    })
    .await?;

    create!(Deployment { environment_id: environment.id }).await?;

    Ok(())
}

#[seeder]
pub async fn roles() -> laravel::Result<()> {
    create!(Role { name: "editor" }).await?;

    Ok(())
}

#[seeder]
pub async fn posts() -> laravel::Result<()> {
    Post::factory().create().await?;

    Ok(())
}
