<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/changelog/release-template.md",
        "section": null,
        "seen": "ad09abb5"
      }
    ]
  },
  "agentInstructions": "Before writing. Read every change that went into the release, what a person can now do that they could not, and what changed in the contract others build on. List the changes. Drop the ones no reader can notice. Commit messages are evidence that something changed and never the words to use.\n\nWho reads it. Two people. One uses the product and wants to see in a few seconds whether something is new for them. The other builds on it, on the team or at a partner, and wants to know whether updating will break their work and what to do. Both scan and do not read. The first stops after the opening or at Added. The second looks for Breaking and For developers. Write you, one change a line, from their side.\n\nChoosing a block. A change is one line in a list. Show a picture under a line where a screen says it faster, a code block where the reader has to change code, and a small table where several old names have new ones. The warning about updating is a callout, because it must not be missed.\n\nThe opening. No heading. One or two sentences: whom the release reaches, the one change most readers care about, and whether anything breaks. Too thin: this release contains several improvements. Right: school leads can now invite up to twenty teachers at once. Nothing breaks for people who use the studio; if your own code sends invitations, read Breaking first.\n\nThe headings. Use only these, spelled like this, in this order, and only those that hold something: Breaking, Added, Changed, Deprecated, Removed, Fixed, Security, For developers.\n\nBreaking. What stops working, first, each line with what takes its place. Added. What the reader can now do, said as something they do. Changed. What works differently, with how it was. Deprecated. What still works and will go, with what replaces it. Removed. What is gone. Fixed. A fault somebody could have met, told by what they saw and not by its cause. Security. What was closed, who was exposed, and what to do. For each, too thin: improved invitations. Right: an invitation on its last day now says Ends today, where it used to say 0 days left.\n\nFor developers. What to change in code that builds on this: the new shape, or the lines before and after. Keep it to what a reader must type, and link the guide for a longer move.\n\nUpdating. Only when something breaks. A callout at the end, with no heading: what breaks and the one thing to do first, with the link to the full move.\n\nBefore saving. Read only the first word of every line: can a reader find their change? Check that each line is true of this version and not of the next. Leave no placeholder.",
  "page": {
    "id": "template-changelog-release",
    "title": "Changelog release",
    "description": "Use it for the page of one released version: what changed, for whom, and what to do about it.",
    "keywords": [
      "changelog",
      "release",
      "version",
      "breaking",
      "added",
      "changed",
      "fixed"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The sources of a site — content, data and artifacts · § Docs site map · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

{Whom the release reaches, the change most readers care about, and whether anything breaks}

## {Breaking, Added, Changed, Deprecated, Removed, Fixed, Security or For developers}

- {One change, as the reader meets it}

> [!IMPORTANT] Upgrading
> {What breaks, and the first thing to do}
