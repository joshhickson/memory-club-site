# The club's domain: memoryclub.org

**Created:** 2026-12-22 · **Updated:** 2026-12-23

The site's address is `https://memoryclub.org/`. `www.memoryclub.org` sends people there. The domain is registered at GoDaddy until 2027-12-22.

**Where it stands (2026-12-23):** the site is live, and all the DNS records below are in place. Two-step sign-in, auto-renew, domain privacy and the domain lock are on. GitHub has verified the domain for the `joshhickson` account.

**Security certificate:** issued on 2026-12-23, and **Enforce HTTPS** is on. GitHub had never started the request, although every DNS record was right. Removing the custom domain and entering it again started it, and the certificate was approved within a minute. GitHub renews it by itself. If it ever goes missing for a day, do the same again.

The steps stay here for whoever sets this up again, for example after a move to a club account.

## Part 1: Protect the domain

1. In GoDaddy, turn on two-step sign-in and auto-renew.
2. Decide where the site's repository will live at launch: a personal account or a GitHub organization for the club. Do the next steps in that account's settings. If the repository moves to another account later, repeat them there.
3. On GitHub, open that account's **Settings → Pages** (the account's settings, not the repository's) and click **Add a domain**. Enter `memoryclub.org`.
4. GitHub shows a TXT record. In GoDaddy, open the domain's **DNS** page and add it. For the name, enter only the part before `.memoryclub.org`.
5. Back on GitHub, click **Verify**. The record can take up to 24 hours to show up. Leave it in GoDaddy afterwards.

This stops anyone else on GitHub from publishing a site at the club's domain.

## Part 2: Connect it (at launch)

Do this at step 6 of "Launch the site for the first time" in `README.md`. **Enter the domain on GitHub before changing these records.** GitHub warns that the other order can let someone else use the domain.

On GoDaddy's **DNS** page:

1. Delete the A records already on `@`. On 2026-12-22 they pointed to GoDaddy's own addresses, `3.33.130.190` and `15.197.148.33`. If GoDaddy won't let you, turn off forwarding for the domain first.
2. If there's already a `www` record, delete it.
3. Add these:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `<account>.github.io`, where `<account>` is the one that owns the repository |

4. Leave the other records alone, especially the TXT record from Part 1 and any NS records. Don't add a `*` record.
5. On GitHub, wait for the domain check to pass, then turn on **Enforce HTTPS**. This can take up to 24 hours.
6. Go back to the launch steps in `README.md`.

## Part 3: Check it (right after launch)

- `https://memoryclub.org/` opens the site, with a padlock.
- `http://memoryclub.org/` and `https://www.memoryclub.org/` both end up there.
- A shared link shows the club's picture and name.

## Later

- **Handing over:** move the domain to a club-owned GoDaddy account, and record who pays and when it renews. If the domain lapses, the site's address stops working and someone else can buy it.
- **A club email address** at this domain is possible, but it needs a mail service. Nothing is set up.

The GitHub values come from [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), checked 2026-12-22.
