# trstd-login-icon

Placeholder for the **#trstd Login** badge in the top navigation. The real
element will be delivered by an external component; everything here is a stand-in
that reserves its place, size and behaviour.

## Where it is

`SiteNav.dc.html`, two instances (desktop and mobile), both marked
`data-trstd-login-icon`; the desktop one additionally carries
`id="trstd-login-icon"`.

| | |
|---|---|
| Position | Far right of the nav bar, after Log in / Join free |
| Size | 33 × 21 px |
| Assets | `assets/trstd-login-off.svg`, `assets/trstd-login-on.svg` |
| State | `loginActive` in the SiteNav logic class |

## Rules

- **No hover state.** The external component will not have one. Full black at
  rest, no opacity change, no transition.
- **Not a login control.** Its function is unrelated to Log in and Join free —
  it does not open the join layer, and it must not be styled as a button.
- **Independent state.** `loginActive` is separate from `signedIn`. Toggling the
  badge must not switch the nav between Log in / Join free and the account chip,
  and logging in must not change the badge.
- Current stand-in behaviour: a click toggles between the off and on state, so
  both states can be reviewed. The external component will own this.
- Keep the two SVG assets in sync with whatever the external component ships;
  they define how the on and off states look.

## When the external component arrives

Replace the two `<img data-trstd-login-icon>` tags with the component's own
mount. Keep the attribute on the mount so this note and any styling still
resolve. The `loginActive` state and `loginBadgeAction` in the logic class can
then be removed — nothing else in the nav depends on them.
