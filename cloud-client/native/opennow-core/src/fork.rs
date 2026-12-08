//! Fork policy.
//!
//! This build is a fork of OpenNOW. The OpenNOW team runs a few services for
//! its own releases: a bug report and analytics endpoint, an update feed, and
//! a community proxy. A fork must not use them. Reports from a fork would
//! pollute their data, their update feed would replace the fork with OpenNOW,
//! and their proxy is theirs to pay for.
//!
//! Everything that would reach one of those services asks this module first.
//! The `upstream-services` Cargo feature turns them back on. It exists so the
//! original test suite can still run against the original behaviour, and it is
//! never enabled in a packaged build. See `FORK.md`.

/// True only when built with the `upstream-services` feature.
pub const UPSTREAM_SERVICES: bool = cfg!(feature = "upstream-services");

/// Shown wherever the application would offer an update.
pub const UPDATES_MESSAGE: &str =
    "This build does not update itself. Install a newer package to update.";

/// Returned when the community proxy is requested or set as the session proxy.
pub const COMMUNITY_PROXY_MESSAGE: &str = "The community proxy is not available in this build.";

/// Returned when a bug report or feedback is submitted.
pub const REPORTING_MESSAGE: &str = "Bug reports and feedback are not available in this build.";

/// `upstream` when OpenNOW's services may be used, otherwise nothing.
pub const fn upstream_only(upstream: &'static str) -> Option<&'static str> {
    if UPSTREAM_SERVICES {
        Some(upstream)
    } else {
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn upstream_endpoints_follow_the_feature() {
        let endpoint = "https://upstream.example";
        assert_eq!(
            upstream_only(endpoint),
            UPSTREAM_SERVICES.then_some(endpoint)
        );
    }

    #[cfg(not(feature = "upstream-services"))]
    #[test]
    fn a_default_build_uses_no_upstream_service() {
        assert_eq!(upstream_only("https://upstream.example"), None);
    }
}
