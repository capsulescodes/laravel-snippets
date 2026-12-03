use laravel::http::UploadedFile;

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateAvatar {
    #[validate(required, image, max_kilobytes(2048))]
    pub avatar: UploadedFile,
}
