use std::sync::{Mutex, Once};
use std::sync::atomic::{AtomicBool, Ordering};

use laravel::prelude::*;
use laravel::testing::TestResponse;
use laravel::validation::Validate;
use serde_json::Value as Json;

static VALUES: Mutex<Vec<Json>> = Mutex::new(Vec::new());

static IS_EDITABLE: AtomicBool = AtomicBool::new(false);

static IS_INVALID: AtomicBool = AtomicBool::new(false);

pub trait Value: Sized {
    fn read(value: &Json) -> Option<Self>;
}

impl Value for &'static str {
    fn read(value: &Json) -> Option<Self> {
        value.as_str().map(|text| &*Box::leak(String::from(text).into_boxed_str()))
    }
}

impl Value for char {
    fn read(value: &Json) -> Option<Self> {
        let mut characters = value.as_str()?.chars();

        characters.next().filter(|_| characters.next().is_none())
    }
}

impl Value for bool {
    fn read(value: &Json) -> Option<Self> {
        value.as_bool()
    }
}

impl Value for Json {
    fn read(value: &Json) -> Option<Self> {
        Some(value.clone())
    }
}

impl<T: Value> Value for Vec<T> {
    fn read(value: &Json) -> Option<Self> {
        value.as_array()?.iter().map(T::read).collect()
    }
}

impl<T: Value, const N: usize> Value for [T; N] {
    fn read(value: &Json) -> Option<Self> {
        Vec::<T>::read(value)?.try_into().ok()
    }
}

macro_rules! integer {
    ($($type:ty),*) => {
        $(impl Value for $type {
            fn read(value: &Json) -> Option<Self> {
                value.as_i64().and_then(|number| number.try_into().ok()).or_else(|| value.as_u64().and_then(|number| number.try_into().ok()))
            }
        })*
    };
}

macro_rules! decimal {
    ($($type:ty),*) => {
        $(impl Value for $type {
            fn read(value: &Json) -> Option<Self> {
                value.as_f64().map(|number| number as $type)
            }
        })*
    };
}

macro_rules! tuple {
    ($($type:ident $item:ident),*) => {
        impl<$($type: Value),*> Value for ($($type,)*) {
            fn read(value: &Json) -> Option<Self> {
                match value.as_array()?.as_slice() {
                    [$($item),*] => Some(($($type::read($item)?,)*)),
                    _ => None,
                }
            }
        }
    };
}

integer!(i8, i16, i32, i64, isize, u8, u16, u32, u64, usize);

decimal!(f32, f64);

tuple!(A a, B b);

tuple!(A a, B b, C c);

tuple!(A a, B b, C c, D d);

pub struct Form {
    pub email: String,
    pub password: String,
    pub remember: bool,
    pub title: String,
}

#[cfg(panic = "abort")]
pub fn record() {
    static RECORD: Once = Once::new();

    RECORD.call_once(|| {
        let hook = std::panic::take_hook();

        std::panic::set_hook(Box::new(move |panic| {
            let _ = std::fs::write("/tmp/panic", panic.to_string());

            hook(panic);
        }));
    });
}

pub fn values(query: Option<&str>) {
    *VALUES.lock().unwrap() = query.and_then(|query| query.strip_prefix("values=")).and_then(|values| serde_json::from_str(&decode(values)).ok()).unwrap_or_default();

    IS_EDITABLE.store(false, Ordering::Relaxed);
    IS_INVALID.store(false, Ordering::Relaxed);
}

pub fn editable() {
    IS_EDITABLE.store(true, Ordering::Relaxed);
}

pub fn refusal() -> Option<&'static str> {
    if VALUES.lock().unwrap().is_empty() {
        return None;
    }

    if !IS_EDITABLE.load(Ordering::Relaxed) {
        return Some("The values of this block are fixed.");
    }

    IS_INVALID.load(Ordering::Relaxed).then_some("A value of this block has the wrong type.")
}

pub fn value<T: Value>(index: usize, default: T) -> T {
    let Some(value) = VALUES.lock().unwrap().get(index).cloned() else {
        return default;
    };

    T::read(&value).unwrap_or_else(|| {
        IS_INVALID.store(true, Ordering::Relaxed);

        default
    })
}

pub fn list<T: Value, const N: usize>(index: usize, default: [T; N]) -> Vec<T> {
    value(index, Vec::from(default))
}

fn decode(hex: &str) -> String {
    let bytes = (0..hex.len() / 2).filter_map(|index| u8::from_str_radix(hex.get(index * 2..index * 2 + 2)?, 16).ok()).collect();

    String::from_utf8(bytes).unwrap_or_default()
}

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
