# Security Policy

## Supported Versions

GitScope is under active development and does not yet publish versioned releases. Security fixes are applied to the latest commit on `main` and deployed to the public service after validation.

| Version | Supported |
| --- | --- |
| Latest `main` | Yes |
| Older commits and forks | No |

## Reporting a Vulnerability

Do not open a public issue, discussion, or pull request for an undisclosed vulnerability.

Use [GitHub Private Vulnerability Reporting](https://github.com/dev-andrewm/gitscope/security/advisories/new) to submit the report privately. If that feature is temporarily unavailable, contact the maintainer through the contact method listed on the [maintainer's GitHub profile](https://github.com/dev-andrewm) without including exploit details in a public message.

Include when possible:

- affected endpoint, component, or commit;
- reproduction steps or proof of concept;
- expected and actual behavior;
- potential impact and required privileges;
- suggested mitigation;
- whether the issue may already have been disclosed elsewhere.

The maintainer aims to acknowledge complete reports within five business days. Validation, remediation, release, and disclosure timing depend on severity and complexity. Please allow a reasonable remediation period before public disclosure.

## Safe Research Rules

- Use local environments and accounts you control whenever possible.
- Do not access, alter, retain, or disclose another user's data.
- Do not perform denial-of-service testing or automated high-volume requests against production.
- Do not send unsolicited email through the production service.
- Stop testing and report immediately if you encounter credentials or personal data.
- Preserve confidentiality until a coordinated disclosure date is agreed.

Good-faith research following these rules will be evaluated constructively. This policy does not authorize illegal activity or testing against third-party services such as GitHub, Render, Resend, or GoDaddy.

## Secrets

If a credential appears in Git history, logs, screenshots, issues, or pull requests, notify the maintainer privately and consider it compromised. Do not attempt to validate a suspected production credential by using it.

See the public [security and privacy baseline](./docs/SECURITY_BASELINE.md) for credential scopes and the current data inventory.
