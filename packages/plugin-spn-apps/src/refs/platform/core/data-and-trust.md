<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/02-constructs/03-platform/01-core/04-data-and-trust.md",
        "seen": "5213e941"
      },
      {
        "path": "spn-foundation/docs/04-capabilities/03-platform/01-core/04-data-and-trust/",
        "seen": "f76c03c6"
      }
    ]
  }
}
-->

# Data and Trust

What the platform already gives you: an ownership rule for every piece of data, a classification taxonomy that dictates handling, an authorization check that runs before every mutation, and an append-only trail that records the result either way. Do not add a second permission check inside a service body, a bespoke audit table, or your own sensitivity tagging scheme — call the platform's, and read this before you decide where a new store's data lives.

What a value, a field and a record are, and which look hints and shapes a record carries, is stated once in the Data refs ([`../../support/data/`](../../support/data/README.md)). This ref says only what the platform adds to them: where data may reach, and what evidence a change leaves.

## Every piece of data has exactly one owner

The owner of a piece of data is a node on the tenancy tree — nothing else, and no second scheme layered over it.

| Level | Holds | Follows |
| --- | --- | --- |
| the platform's own | operational and compliance data belonging to the root organization | the platform |
| an account's | everything a customer organization creates — business records, documents, usage | the account, and its descendants |
| a person's | an identity's own profile, preferences and consent | the person, across every organization they act in |

When you query, query inside one owner's level; that needs no reference at all. The moment a read crosses levels — an audit process reading account data, a support tool reading a person's profile — it becomes a **cross-schema reference**, and it MUST go through a governed surface the caller reaches for on purpose, never a join a query planner is free to take on its own. The platform's own reads across owners are recorded (see Data reach, below).

Personal data follows the person rather than any organization — that is what lets a data-subject request follow somebody wherever they went, while every action they took is still recorded against the organization they acted in at the time.

## Data reach: the closed list of ways a call reaches a record

Every record has one owning organization. **A call reaches a record only by a kind its method declares, from the owning organization, and a kind outside the list does not exist** (`RULE.PLATFORM.CORE.076` · MUST · skill:spn-apps/implement). A service method declares its kind with `@SPDataReach`, beside `@SPAuthorize`; a method that declares nothing is `ORG`, the owner-only filter every method already had.

| Kind | Who gets in |
| --- | --- |
| `ORG` | members of the owning organization |
| `PARENT_ORG` | an organization above the owner: the platform over every organization, or the owner's parent; writes only through named operator commands |
| `CHILD_ORG` | an organization below the owner that the record is about; being a child alone is not enough, and it writes only its own acts |
| `RELATION` | an organization outside the owner's line, through one of the module's named relations, while it is live; writes only the acts the relation names |
| `SHARED` | any signed-in organization, on a record its owner opened to all; never written by the reader |
| `PUBLIC` | anyone signed out, on the site's organization's published records; an update only through a token it declares |

A new kind is a major release with a migration. Ten rules hold every kind, so a module that declares one writes none of them again:

1. Each audience has its own method; the owner's method never gains a flag that opens it.
2. Each audience's method returns its own result, and `SHARED` and `PUBLIC` never carry a personal field.
3. The service names relations; the repository owns its columns, writes its own `WHERE` with a switch over every kind, and uses `1 = 0` for each kind the entity is not reached by. A refusal test proves each `1 = 0`.
4. A refusal answers not found, whether the row is missing, out of reach or its relation ended.
5. A relation or child is checked when its organization is written onto a record, and ended by the act that ends it, in the same transaction.
6. An act runs as the caller. A `PUBLIC` update has no caller, so it runs as the owner organization's system principal, only in a case on the closed list below, under a `PUBLIC` frame that declares a proof.
7. A `PUBLIC` method is safe to expose: one that declares no proof only reads, and its route declares a rate limit or the call is refused.
8. Nothing is copied to give access; a file follows the reach of the record that names it, and a host proves reach before it calls another module host-authorized.
9. A cache serves `ORG` only.
10. Each crossing method ships a refusal test: a caller without the proof gets not found.

Each method reaches by its own kind, and the scope never travels into a method that is gated: a gated method enters a fresh frame, and one that declares nothing is `ORG` on the caller.

**The platform's reads across owners are recorded.** Under `PARENT_ORG`, one row per call, a list's as well as a record's, lands in the platform's trail before the result leaves the service. It names the operator, the method, the kind, the command as sent, each record returned and its owning organization. A record that fails fails the call, no copy goes into the owner's trail, and no other read is recorded, since a relation's or a child's reads are covered by the write that opened them.

**Work switches to another organization's system principal only for a case on a closed list**, and each switch names its case where it switches and where it asks for the system user. The platform's own cases are ten: `INVITATION_ACCEPTED`, `PUBLIC_UPDATE`, `ORG_PROVISIONING`, `NOTIFICATION_DELIVERY`, `FILE_PROCESSING`, `PRIVACY_REQUEST`, `SIGN_IN_CODE_SENT`, `AUDIT_WRITE`, `OWNERSHIP_TRANSFER` and `MEMBER_AUTO_ONBOARDING`. A module declares its own cases in its contributions, each with a module-prefixed code and a one-line reason, such as `HIR.WRITE`; IAM checks every switch against the platform's cases plus the ones the switching module declared, and refuses a case that is undeclared or another module's. The audit row names the case and its owner. A case not on the list is not a reason to cross.

## Classification

Every store you create carries a classification that dictates its handling — encryption, retention guidance, and whether it must stay inside its region:

```ts
export enum DataSensitivityType {
  PUBLIC = 'PUBLIC',              // openly publishable
  INTERNAL = 'INTERNAL',          // for people inside the organization holding it
  CONFIDENTIAL = 'CONFIDENTIAL',  // limited within that, and damaging if it left
  RESTRICTED = 'RESTRICTED',      // the tightest handling a severity alone can ask for
  PII = 'PII',                    // personal data: GDPR, CCPA, PIPEDA, India's DPDP Act — an obligation, not a severity
  PII_SPECIAL = 'PII_SPECIAL',    // special categories of personal data, health aside: GDPR Article 9
  PHI = 'PHI',                    // health data — a different obligation, and a different regulator: HIPAA, GDPR Article 9
  PCI = 'PCI',                    // payment card and payment system data: PCI DSS, and in India the RBI's rules on storing card data
}
```

The last four are levels of their own rather than shades of `RESTRICTED` — that is the whole reason the list is not four long. Write the handling rule for the obligation the data carries, not for a severity you guessed at, and a reader will not have to guess which "restricted" things carry which regulatory duty.

A classification names the obligation of the data and nothing else. A child's consent is a fact on the person's record, kept by IAM; whether an organization is a Significant Data Fiduciary under India's DPDP Act is an organization compliance setting; where a store lives is the estate's region. Never add one of the three to this list.

Classify at the level of one field, not one table — that is what lets an export redact a sensitive field while still shipping the ordinary one beside it, and what lets a deletion request remove a health note without destroying the record's audit history around it.

## Authorization runs before every mutation, every time

Every mutation is authorized against the acting principal's granted roles, and the check runs every time, not once at sign-in. **Least privilege follows directly**: a principal reaches exactly what its roles say, with no ambient capability and no path around the check.

Put the authorization check **before** the service runs, never after — MUST. A refused mutation must never touch storage at all. Which roles and permission codes exist is the tenancy model's to state; write the check so it reads that resolution rather than reimplementing it.

## The trail is evidence, not a claim

Every authorized mutation, and every attempt at one, lands on one append-only trail. Its contract has no update and no delete — a record you can edit is not evidence, it is a claim wearing the shape of one. Do not build an audit table your own module can update; write into the shared trail instead. Your service keeps the record in its own transaction, and it is written before the commit, so no work commits without its record.

The trail exists so one sentence is always answerable from evidence rather than reconstructed after the fact: *which principal performed which action, in which organization, under which policy — and was it allowed?* Read that sentence as the acceptance test for every capability you build on this foundation.

A record names its actor explicitly rather than having the trail derive one from the request — some of the most important records are written where there is no session to read from: a failed sign-in before anybody is authenticated, a security event about somebody else, a scheduled job with no person behind it. An identity's own self-service happens in no organization at all, so a record like that carries no organization and no membership, rather than an invented one.

An audit record captures four facets, and when you write one, fill in what you actually know rather than reach for a placeholder:

| Facet | Fields |
| --- | --- |
| Actor | principal, identity, display name — including pre-auth and system actors |
| Surface | app, app site, session, device, IP address, user agent, request id |
| Event | category, action, name, severity |
| Subject | record type and id the action touched |

Reads of the trail are organization-scoped from the caller's own authorization context — a partner integrating a compliance or support tool reads through that same scoping, never a raw table.

## Retention and privacy are policies, not constants

Retention and privacy are not platform-wide constants — they are one organization's own **data policy**, layered over a platform default for its org category:

| Layer | Scope |
| --- | --- |
| Platform default (one per org category) | seeded by the platform; complete — every section populated |
| Organization override (one per organization) | partial — an unset section inherits the category's default |

| Section | Setting | Meaning |
| --- | --- | --- |
| retention | `userDataDays` | active-user personal data retention; `0` = keep indefinitely |
| retention | `inactiveUserDays` | deactivate/purge after this much inactivity; `0` = never |
| retention | `auditLogsDays` | audit-log retention |
| retention | `deletedUserDays` | grace window between soft-delete and hard-delete |
| privacy | `allowDataExport` | permit data-subject export |
| privacy | `allowDataDeletion` | permit hard erasure |
| privacy | `anonymizeOnDeletion` | anonymize in place instead of hard-deleting |

Read the **effective policy** — the section-by-section merge of the two layers — never the seeded defaults directly; that is what lets a platform default evolve without drifting away from what every organization actually reads.

**Unlike an auth policy, a data policy resolves whole: the nearest layer holding one wins entirely, and it does not merge attribute by attribute.** Retention has no agreed direction — longer is stricter for an audit obligation, shorter for a privacy one — so merging two organizations' answers would produce a promise neither of them made. If you are writing a purge job or a data-subject flow, consult the effective policy every time rather than a constant you hard-coded once; the policy store and merge are implemented, but enforcement is a per-module responsibility, so until your module consults it, the policy is advisory for the data your module owns.

## Each person's rights are controls your module answers

Every privacy law gives a person the same handful of rights over their data, numbered differently, so the platform builds each right once. **A module that holds personal data answers each duty — MUST**: access, export, correction, erasure, consent, retention and deletion, and breach notice. Erase in place where you can. Where a record must stay, such as the audit trail, anonymise it instead. Mark each personal field on its contract, so the export finds it, the erasure clears it and every log line prints it redacted. Build each duty once for every law; only the mapping of a duty to a law's article differs per law. The contract a module joins to answer a person's request is planned, so until it ships these duties are open for your module's data, and the control map says so row by row.

**Each law is answered in the role held under it** (`RULE.PLATFORM.CORE.049` · MUST · skill:spn-apps/implement). Your platform is the controller of its own people's data, and SaaS Plane's modules are the processor. So your team runs the controller's share: the privacy notice, the processing agreement with each tenant, the list of subprocessors, the person a request goes to, and the clock on each answer. That clock is one month under GDPR and UK GDPR, 45 days under CCPA and 30 under PIPEDA.

## A secret you must read back is stored sealed

Most secrets are never read back — a password is checked against a one-way hash, so nothing recoverable is stored. Some must be used later: the key an organization brings for its own email vendor, the client secret of its sign-in provider, a person's authenticator seed. Carry such a secret in the configuration's **`internal` block**, the write-only half of the shape: a caller may write it, and every read model masks it. Give a configuration that holds no supplied secret no block at all, because an empty block claims a protection with no subject (`RULE.PLATFORM.CORE.029` · MUST · skill:spn-apps/implement).

The mask guards the reply. It does not guard the row, so a copy of the database, a backup, or a query by a read-only role would hold the secret as it was typed. **So a secret that must be read back is stored sealed** (`RULE.PLATFORM.CORE.041` · MUST · skill:spn-apps/implement): the service encrypts the value before it saves the row.

- Encrypt the whole `internal` block, under a **data key** made for that value alone.
- A key service holds the **master key** that protects every data key. It is kept apart from the key that encrypts the data, and only the running service may use it.
- The row holds one sealed value. A read opens it for the one path that uses the secret, and the read model still masks it.
- A sealed value is bound to what it belongs to — the organization, the table and the row; a person's own secret is bound to the identity in the organization's place. A sealed value copied into another row does not open there.

A value that does not open gives the caller nothing, and nothing falls back to a value stored in plain. The rule covers every table that keeps an `internal` block, and each one added later. The capability that seals and opens is **the seal**, a backing-resource family of the Support stage; how a value is sealed, who holds the key and what a caller owes the seal are that family's to state. **It is built**: the Support stage ships it, and the platform seals every table that keeps an `internal` block. What is proven only on a real cloud account, and has not been run there yet, is the key's own behaviour: that its policy cannot be changed after it is created, and that each use of it reaches the audit trail.

## Disclosure

Nothing sensitive is stored where a caller can read it, and nothing is decided there — a control the browser hides is a courtesy, the server refusing the call is the guard. When you write an error path, disclose only what to do next, never what the platform is made of — MUST NOT leak a stack detail, an internal identifier, or anything that turns an error message into a reconnaissance tool.

Every guarantee on this page carries a test identified by a behaviour id, so a trust claim is never just a sentence nobody checked — write your own guarantees the same way, with a case that proves them, so a guarantee that stops holding shows up as a red test rather than a paragraph that quietly became false.

## What a partner follows, by what they build and deliver

A fixed list of security standards would be wrong for most partners, so the answer starts from the product. **The `TRUST` lens guides a partner by what they build and deliver, and never hands them one fixed list** (`RULE.PLATFORM.CORE.042` · MUST · skill:spn-apps/implement). It asks who buys the product, in which markets and regions, what data it holds, and whether it takes payments or runs AI, then names the standards that apply, in order, with what each asks of the code and of the estate.

**The floor is met by construction, and a partner inherits it from the modules they compose — MUST**: OWASP ASVS 5.0 Level 2, the OWASP Top 10 and API Security Top 10, and NIST SP 800-63B AAL2, with AAL3 for an administrator's step-up. Every other standard — SOC 2, ISO/IEC 27001 and 27701, GDPR, HIPAA, PCI DSS, FedRAMP, the AI standards, the CIS Benchmarks — is added by the partner's answers. The whole guide, row by row, is the spn-devex plugin's `refs/devex/agent/lenses/trust.md`. A standard's full text is never carried; its detail is read from its own source when a case needs it.

## Supported, certified, and the control map

**Every control the trust envelope asks for is one row of the control map** (`RULE.PLATFORM.CORE.044` · MUST · skill:spn-apps/implement), in the trust chapter. A row names the standards that ask for it, who carries it (`foundation`, `estate`, `foundation + estate` or `company`), what answers it, the evidence a reviewer can run again, and whether it is met. You read the same rows: the foundation's are the ones you never build, and the company's are your team's.

**A standard reads supported only once every foundation and estate row asking for it is met** (`RULE.PLATFORM.CORE.045` · MUST · skill:spn-apps/implement). A control is met once a test or a check has seen it refuse something, and an estate control once it is deployed. A company row never decides the claim, and only an outside auditor makes a standard certified.

More rules travel with the map:

- **A breach of personal data is reported within 72 hours** (`RULE.PLATFORM.CORE.047` · MUST · skill:spn-apps/implement). As controller, your platform tells the supervisory authority and each person affected; SaaS Plane, as processor, tells you without undue delay.
- **Every finding is rated with CVSS v4.0 and fixed within its deadline** (`RULE.PLATFORM.CORE.046` · MUST · skill:spn-apps/implement): 7 days for critical, 30 for high, 90 for medium, 180 for low. A self-assessment is never read as a test.
- **Production promises an RPO of 15 minutes and an RTO of 4 hours**, proven by a restore once a year (`RULE.PLATFORM.CORE.048` · MUST · skill:spn-apps/implement).
- **A feature made for non-production, such as a simulated time, cannot run in production.** It is a row of the control map, carried by the service's boot refusal and the API entry's gate.

## The five pre-ship questions

Before you ship a new capability, answer all five — a design that cannot answer one of them is not finished:

| # | Question | Answered by |
| --- | --- | --- |
| 1 | Tenancy & isolation — which organization owns each record, and how is the account boundary held? | the tenancy model |
| 2 | Residency — which `{env}` does the data live in, and does it stay in its region? | the classification and the environment coordinate |
| 3 | Least privilege — which principals, holding which roles, can reach it, and provably no one else? | the tenancy model's roles and permissions |
| 4 | Auditability — does every access answer the auditability test? | the append-only trail |
| 5 | Contract-reachability — is the capability reachable only through its declared contract? | the surfaces model |

A capability that ships without asking these first has its answer retrofitted under deadline.

## What this replaces

| If you are about to build | Stop — the platform already has it |
| --- | --- |
| a second permission check inside a service body, beside the declared gate | one gate, declared once on the contract service method |
| a custom `audit_events` table your own module writes and updates | the shared append-only trail, written with the work it records |
| a home-grown "sensitivity" enum per module | `DataSensitivityType`, applied at the field |
| a per-module retention constant | the organization's effective data policy, read fresh each time |
| an error response that echoes an internal exception message | a disclosure-safe failure — tell the caller what to do, never what broke |

## Left out

The residency worked example (an insurance platform's CSV export walked through all five pre-ship questions) is left out — it is a teaching illustration in the capability chapter, not a rule you would cite. The schema-change discipline (append-only, forward-compatible, because both versions run during a deploy) is left out of this file; it belongs beside the migration tooling a module author actually runs, not beside the ownership model.
