# christopherpink.com

My personal site, and the AWS setup that runs it.

## How it works

```
visitor -> Route 53 (DNS) -> CloudFront (HTTPS, security headers) -> private S3 bucket
push to main -> GitHub Actions -> short-lived AWS token -> S3 + cache refresh
```

## Security choices

- **Private storage.** The S3 bucket blocks all public access. Only this one CloudFront distribution can read it.
- **No stored keys.** GitHub Actions signs in to AWS with a short-lived token (OIDC), tied to this repo's permanent ID and the `main` branch.
- **Least privilege.** The deploy role can update the site's files and refresh the cache. It can't change the infrastructure.
- **Strict browser rules.** The Content Security Policy only allows the site's own files. No third-party scripts and no trackers.
- **Locked-down domain.** Only Amazon may issue certificates for it, and email that claims to come from it should be rejected.
- **Pinned dependencies.** GitHub Actions are pinned to exact commits.
- **Cost guardrail.** A budget alert emails me when spending climbs.

## What's here

| Folder | Contents |
|---|---|
| `site/` | The website: HTML, CSS and plain JavaScript, no build step |
| `infra/` | The AWS setup, in Terraform |
| `.github/workflows/` | The deploy that runs on every push to `main` |

## Setting it up

From AWS CloudShell, signed in as an admin (not root):

```bash
bash setup.sh dns    # creates the DNS zone and prints its nameservers
bash setup.sh site   # builds the rest, once the registrar points to them
```
