use laravel::db::{self, col, seeder, values};
use laravel::model::create;
use laravel::str::Str;
use laravel::time::ToSpan;

use crate::models::{
    Category, Comment, Deployment, Environment, Image, Invoice, Order, Photo, Podcast, Post, Priority, Product,
    Profile, Project, Role, Subscriber, Tag, Team, Ticket, User, Video,
};

const USERS: [(&str, &str); 4] = [
    ("Sally Reed", "sally@laravel.com"),
    ("Desmond Cole", "desmond@laravel.com"),
    ("Molly Hart", "molly@laravel.com"),
    ("Victoria Lane", "victoria@laravel.com"),
];

const POSTS: [&str; 14] = [
    "Rust tips",
    "Routing basics",
    "Validation rules",
    "Queues in production",
    "Database migrations",
    "Model relationships",
    "Testing HTTP requests",
    "Caching strategies",
    "Scheduled tasks",
    "Sending mail",
    "File storage",
    "Rate limiting",
    "Broadcasting events",
    "Deploying to Forge",
];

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

    let vapor = create!(Team { name: "Vapor" }).await?;

    for (index, (name, email)) in USERS.into_iter().enumerate() {
        let rank = index as i64 + 1;

        let member = create!(User {
            name: name,
            email: email,
            password: "password",
            votes: rank * 60,
            active: rank % 2 == 1,
            team_id: if rank % 2 == 0 { vapor.id } else { team.id },
        })
        .await?;

        create!(Comment {
            post_id: post.id,
            user_id: member.id,
            body: format!("A comment by {name}."),
            approved: rank % 2 == 0,
            commentable: &post,
        })
        .await?;
    }

    for (index, title) in POSTS.into_iter().enumerate() {
        let rank = index as i64 + 1;

        let entry = create!(Post {
            user_id: rank % 5 + 1,
            title: title,
            slug: title.slug(),
            body: format!("A post about {}.", title.to_lowercase()),
            category: if rank % 2 == 0 { "news" } else { "tutorials" },
            votes: rank * 25,
            views: rank * 100,
            published_at: (rank % 3 != 0).then(|| laravel::now() - rank.days()),
            featured: rank % 5 == 0,
        })
        .await?;

        if rank % 2 == 0 {
            create!(Comment {
                post_id: entry.id,
                user_id: rank % 5 + 1,
                body: format!("A comment about {}.", title.to_lowercase()),
                approved: rank % 4 == 0,
                commentable: &entry,
            })
            .await?;
        }
    }

    create!(Tag { name: "rust" }).await?;

    create!(Tag { name: "release" }).await?;

    create!(Role { name: "admin" }).await?;

    db::table("roles").update(values! { title: "Administrator" }).await?;

    db::table("users").filter(col("id").eq(user.id)).update(values! { role: "admin" }).await?;

    db::table("users").filter(col("team_id").eq(vapor.id)).update(values! { role: "editor" }).await?;

    db::table("posts").filter(col("published_at").is_not_null()).update(values! { status: "published" }).await?;

    for balance in [100, 50] {
        db::table("accounts").insert(values! { balance: balance }).await?;
    }

    for stars in [5, 4, 3] {
        db::table("reviews").insert(values! { stars: stars }).await?;
    }

    for body in ["Simplicity is the ultimate sophistication.", "Well begun is half done."] {
        db::table("quotes").insert(values! { body: body }).await?;
    }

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

    for user_id in 2..=5 {
        create!(Order {
            user_id: user_id,
            total: user_id * 1500,
            status: if user_id % 2 == 0 { "paid" } else { "pending" },
            paid: user_id % 2 == 0,
        })
        .await?;
    }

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

    db::table("subscribers").update(values! { email_address: "taylor@laravel.com" }).await?;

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
