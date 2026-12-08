//! Fork policy, checked inside the core's own modules. The tests that drive
//! the shipped binary and watch its network are in `tests/fork_policy.rs`.

use crate::{community, proxy, reports};
use opennow_core::fork::COMMUNITY_PROXY_MESSAGE;
use serde_json::json;

#[test]
fn the_community_proxy_cannot_be_used_as_a_session_proxy() {
    let host = community::COMMUNITY_PROXY_HOST;
    for address in [
        format!("http://player:secret@{host}:51545"),
        format!("{host}:51545"),
        format!("socks5://{}:1080", host.to_ascii_uppercase()),
        format!("https://{host}.:8443"),
    ] {
        assert_eq!(
            proxy::normalize_proxy_url(&address).unwrap_err(),
            COMMUNITY_PROXY_MESSAGE,
            "{address}"
        );
        // An address OpenNOW saved earlier is refused when it would be used,
        // and ignored while the session proxy is off.
        assert_eq!(
            proxy::config_from_settings(
                &json!({"sessionProxyEnabled":true, "sessionProxyUrl":address})
            )
            .unwrap_err(),
            COMMUNITY_PROXY_MESSAGE
        );
        assert_eq!(
            proxy::config_from_settings(
                &json!({"sessionProxyEnabled":false, "sessionProxyUrl":address})
            ),
            Ok(None)
        );
    }
}

#[test]
fn a_proxy_of_the_users_own_is_still_accepted() {
    for address in [
        "http://proxy.example:8080",
        "socks5://player:secret@10.0.0.2:1080",
        "http://altaria.proxy.rlwy.net.example:8080",
    ] {
        assert!(proxy::normalize_proxy_url(address).is_ok(), "{address}");
    }
}

#[test]
fn no_reporting_service_is_configured_by_default() {
    if std::env::var_os("OPENNOW_REPORTS_API").is_some() {
        return;
    }
    assert_eq!(reports::api_base_from_env(), "");
    assert!(!reports::available());
}
