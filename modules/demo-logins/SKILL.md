---
name: demo-logins
description: Add one-tap demo sign-in buttons and a seeded demo roster to an app with authentication and roles, so every role can be tested without typing credentials. Use when the user asks for quick login / demo accounts / test users / "let me switch roles fast" / a way to demo an MVP to workmates or a client. Also use when demo accounts already exist but their passwords are unknown or the buttons don't work.
---

# Demo logins and a seeded role roster

Build two halves that share one source of truth:

1. **A seed script** that creates one account per role in the real auth system.
2. **A panel on the login screen** with a button per account that signs in directly.

The point is speed while building an MVP: a reviewer taps "Bea — Branch Manager"
instead of hunting for a password. Everything here is temporary by construction
and carries its own removal instructions.

## Rule zero: this is a real credential in a real system

The password ends up in source control and, once deployed, on a public page.
Everything below follows from that:

- Never enable it in production by default. Ship it off, opt in explicitly.
- Never point it at accounts holding real customer, payroll, or financial data.
- Give it a written expiry: the removal steps go in the files themselves, not
  only in chat.
- If any account is a **real, reachable address** (often the owner/admin one),
  say so out loud and give the user the exact command to take it back.

If the user's answers imply real data behind these accounts, raise it in a
sentence, then build what they asked with the concern stated.

## Step 1 — Read the project before writing anything

Do not assume a stack. Find, in order:

- **The auth system.** Supabase, NextAuth, Clerk, Devise, Firebase, a custom
  users table. This decides how accounts are created and how sign-in is called.
- **The role model.** A `level`/`role` enum, a join table, permission flags.
  Note orthogonal flags (a `is_finance`-style boolean that is *not* a rank) —
  they need their own account to be testable.
- **Existing seed scripts.** Search `scripts/`, `db/seeds`, `prisma/seed*`,
  `package.json` scripts. **If one already exists, extend it — do not add a
  second.** Two seeders that both claim `admin@example.test` will fight, and the
  loser is whichever ran first.
- **The login page**, and whether it is client- or server-rendered.
- **How env vars reach the client**, and whether they are build-time or runtime.

Report what you found before building. If two candidate rosters exist, ask which
is live rather than guessing — it decides which accounts the buttons sign into.

## Step 2 — One source of truth for the roster

Create a single module (e.g. `lib/demo-accounts.ts`, `app/demo_accounts.rb`)
that both the seed script and the login page import. If the list lives in two
places it *will* drift, and the failure mode is a button that says "invalid
login" for reasons nobody can see.

It holds: a stable key, the credentials, the role, any orthogonal flags, the
scope/tenant, and — worth the space — **one line per account saying what signing
in as them proves**. Use it as the button's tooltip.

Model the real jobs, not the abstract permission levels. "Branch Manager,
Ayala" is testable; "Level 3 User" is not. Cover, at minimum:

- the top role (sees everything)
- each mid role
- **the same role in two different tenants/branches/orgs** — this is the pair
  that proves isolation, and it is the one people forget
- **any orthogonal permission held by a low-ranked account** — e.g. a bookkeeper
  at staff level who sees every invoice while their supervisor sees none. That
  pair proves the flag isn't secretly a rank.
- the narrowest role (what a new hire sees)

Order the list by rank, keeping those pairs adjacent so they are easy to flip
between.

## Step 3 — The seed script must re-sync, not skip

The single most common bug in this pattern:

> The script says "already exists — skipping", so accounts created before the
> shared password existed keep their old random passwords, and every button for
> them fails forever.

So on every run, for every account: create it if missing, and if present, reset
it to the roster's definition — **password, role, tenant, flags, and active
status**. Re-running is then the documented fix for any broken button, and it
also repairs accounts that testing left deactivated or reassigned.

Also:

- Make it idempotent and safe to run repeatedly.
- Confirm the accounts are usable — actually sign in as one and report it. A
  roster nobody can log into is the failure worth catching in the script, not in
  front of the client.
- Print a summary: who, what role, what they prove, and whether each was created
  or re-synced.
- Offer a `--unique-passwords` (or equivalent) mode that gives each account a
  distinct generated password and prints them once. That is the handover
  setting: same roster, nothing a button can use.
- If a superseded seeder exists, delete it in the same change and say so.
  Leaving both is how the collision in step 1 happens.

## Step 4 — Gate the UI, and get the gate right

Default: **on in development, off in production unless explicitly enabled.**

```
enabled =
  flag === 'off'  ? false
: flag === 'on'   ? true
: NODE_ENV !== 'production'
```

Framework-specific traps to check in the docs before writing:

- **Build-time inlining.** In Next.js (`NEXT_PUBLIC_*`), Vite (`VITE_*`), CRA
  (`REACT_APP_*`) and friends, the value is compiled into the bundle. Setting it
  in a hosting dashboard does nothing until a **rebuild**. Say this explicitly —
  users reasonably expect a restart to be enough.
- **Literal member access only.** `process.env.NEXT_PUBLIC_X` is inlined;
  `env[name]` is not. A dynamic lookup silently reads `undefined` in the browser.
- **Server-only vars can't gate client UI**, and putting the flag on the server
  while the panel renders on the client produces a hydration mismatch.

Alternatives worth offering when the user doesn't want a dashboard step:
gate on the platform's own env (`VERCEL_ENV !== 'production'`) so it appears on
preview builds only; or default-on with an explicit `off` switch, which is
simplest and least safe — present the trade-off, let them choose.

## Step 5 — The panel

- Visually unmistakable as temporary: dashed border, a "demo only" label. It
  should look like something that gets removed.
- One button per account: name, role, and tenant/scope. Tooltip = what they
  prove.
- Sign in through the **same call the real form uses**. Don't add a bypass
  route, don't skip the auth system. If the seed hasn't run, it should fail
  exactly like a wrong password.
- On failure, name the fix: "run `npm run seed:roster`".
- Show which button is mid-flight; disable the rest.
- More than ~8 accounts: cap the height and scroll, so the real form stays
  reachable on a phone.
- Never render it on the reset-password / check-your-email states.

## Step 6 — Verify, don't assume

Before reporting done:

- Run the seeder. Paste what it printed.
- Typecheck and lint. Distinguish pre-existing failures from yours.
- Load the login page and confirm the panel renders with every row.
- **Sign in as every account programmatically** — the same call the button
  makes. This is cheap and it is the only check that proves the buttons work.
- Confirm the shared password is not in the server-rendered HTML if that matters
  to the user (it will be in the JS bundle regardless — say so).

Report failures with their output. "Seeded successfully" without the sign-in
check is exactly the claim that turns out to be false.

## Step 7 — Write down the exit

In the roster module's header comment, the env var's comment, and the test docs:

- what to delete (the module, the panel, the flag)
- the command to re-seed with unique passwords
- the command to reset any real address back to a private password
- the fact that this must not survive to production

## Reporting

Tell the user plainly:

- Which accounts exist and what each one proves.
- The shared password, and where it is and isn't safe.
- **Whether the change is deployed.** Check `git status`, and compare against
  the actual remote with `git ls-remote origin <branch>` — a remote-tracking ref
  can be stale, and `origin/main..main` being empty means everything *is*
  pushed, not the reverse.
- That teammates can already sign in by typing the credentials the moment the
  seed runs against a shared database — the deploy only adds the shortcut.
