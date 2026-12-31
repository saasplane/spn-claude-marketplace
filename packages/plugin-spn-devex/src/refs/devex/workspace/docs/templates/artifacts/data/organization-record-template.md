<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/data/organization-record-template.md",
        "section": null,
        "seen": "434da981"
      }
    ]
  },
  "agentInstructions": "Before writing. Ask for the legal name of the company and the country it is incorporated in, in the founder's own words. The record cannot be written without them. Read what the workspace already holds: the organization's code and name, the website address once there is one, and the brand basics.\n\nWhat to fill. Replace each {placeholder} with a fact somebody gave. Where nobody has given a fact and the member may be null, leave null and name it to the founder. Where nobody has given a list, leave it empty. Never guess an address, a registration number, an email or a link.\n\nThe record is written whole, once, with `spnutils data record add {org}-company ORGANIZATION --id {org}`, one `--set <member>='<JSON>'` for each of stage, org, legal, contact, policies and locale. Change one fact later with `spnutils data record update` and the member's path, such as `--set legal.registrationNumber=...`.\n\nThe lists. A contact channel is EMAIL, PHONE, URL or CHAT, for GENERAL, SUPPORT, SALES, BILLING, SECURITY, PRIVACY, PRESS or OTHER, with its value and a label; OTHER needs the label. A social is LINKEDIN, X, GITHUB, YOUTUBE, INSTAGRAM, FACEBOOK, DISCORD or OTHER, with its url, handle and label. An app is where the product is got or opened, with its kind, url and label.\n\nBefore saving. Run `spnutils data validate {org}-company`. Leave no placeholder.",
  "page": {
    "id": "template-organization-record",
    "title": "Organization record",
    "description": "Use it for the organization's one public record, which every site reads: the legal entity, the contact, the policies, the locale and the stage.",
    "keywords": [
      "organization",
      "record",
      "legal entity",
      "locale",
      "stage"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § Docs site map · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

The record is one object. Each top member below is one `--set` of the command that writes it.

```json
{
  "stage": "ALPHA",
  "org": {
    "name": "{Organization name}",
    "logo": null,
    "wideLogo": null,
    "favicon": null,
    "primaryColor": null,
    "websiteUrl": null
  },
  "legal": {
    "legalName": "{Legal name of the company}",
    "countryCode": "{Country of incorporation, two letters}",
    "address": null,
    "registrationNumber": null
  },
  "contact": {
    "channels": [],
    "apps": [],
    "socials": []
  },
  "policies": {
    "privacyUrl": null,
    "termsUrl": null,
    "cookiesUrl": null
  },
  "locale": {
    "languageCode": "{Language, such as en-US}",
    "countryCode": "{Country the sites read in, two letters}",
    "timezone": "{Time zone, such as Europe/Amsterdam}",
    "currencyCode": "{Currency, three letters}",
    "numberFormat": null,
    "dateFormat": null,
    "timeFormat": null,
    "firstDayOfWeek": "{MONDAY, SUNDAY or SATURDAY}"
  }
}
```
