<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/guides/move-template.md",
        "section": null,
        "seen": "487a98cb"
      }
    ]
  },
  "agentInstructions": "Before writing. Read every change in the release that stops something from working, and find each place it is used. Make the move yourself in a real app that uses the old version, and keep what you typed, what failed and in which words. One guide carries past one release.\n\nWho reads it. A developer or an operator at a partner or on the team, whose app stands on the old version. They did not choose the moment and want to know two things at once: does this reach me, and how long will it take. Many can stop after the first section, so let them. The others follow the steps with their own code open. Write you, and use the exact old and new names, since they will search for them.\n\nThe opening. The release and what it carries you past, in one or two sentences, with what you gain.\n\nWho must read this. What somebody has in their code or setup that makes this theirs, and who can skip it. Give a way to find out, such as a word to search for. Too thin: everybody who uses invitations. Right: read this if your own code sends invitations; search it for the old command's name. If you only use the studio, nothing changes for you.\n\nWhat changes. Each thing that breaks: how it was, how it is now, and why. Several old and new names are a table; one is a sentence with the lines before and after. Say what fails if nothing is done, in the words of the error, and whether it fails when building or when running. Name what a reader would worry about and need not: what does not change.\n\nHow to move. The steps in the order they are done, each with what you see when it worked. Say which can wait and which must go together, whether anything stops for the people who use the app, and how to go back.\n\nResult. The one command or page that shows the whole move is done, and what it prints.\n\nRelated. The guide before this one and the one after, for somebody who is several versions behind. Leave it out when there are none.\n\nBefore saving. Give it to an app you did not use to write it. Then read only Who must read this: can everybody who may stop, stop? Leave no placeholder.",
  "page": {
    "id": "template-move-guide",
    "title": "Move guide",
    "description": "Use it for the guide that carries somebody's code or setup past a release that breaks something.",
    "keywords": [
      "guide",
      "move",
      "migration",
      "upgrade",
      "breaking change"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Guide page · § Page templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

{The release, what it carries you past, and what you gain}

## Who must read this

{What you have that makes this yours, how to find out, and who can skip it}

## What changes

| Before | Now | What you do |
| --- | --- | --- |
| `{old name or shape}` | `{new name or shape}` | {what to change} |

{What does not change}

## How to move

1. **{What you do}** {how, and what you see when it worked}

## Result

{The command or page that shows the move is done, and what it prints}

## Related

- [{The guide before or after this one}]({link})
