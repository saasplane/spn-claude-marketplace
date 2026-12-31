<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/workstreams/delivery-template.md",
        "section": null,
        "seen": "c2bd361f"
      }
    ]
  },
  "agentInstructions": "Before writing. Read every change that goes out in this release, the words it was asked for in, the pages it was planned on, and what was really built, which may be less. List what a person can notice. Leave out what nobody outside the code can notice.\n\nWho reads it. Two people. One uses the product or runs a team that does, and wants to know in a few seconds whether anything is different for them. The other is a builder, on the team or at a partner, who has to decide whether to let it out and whether they must change something first. Neither was in the chat. Write you, never the developer. They read the first paragraph and often stop, so it must stand alone. Only the one who has to act reads The move, and that person follows it line by line. Use everyday words. Leave out numbers of questions, changes and orders, the versions and who approved it: the page shows those beside the note.\n\nChoosing a block. Sentences are right for almost every note. Several separate changes are a list, one line each. Steps that must be done in order are a numbered list. Show code only where the reader has to change theirs, and a picture only where a screen says it faster than words.\n\nWhat a person can now do. Open with it, with no heading: who it is for, what they can do that they could not, and where they find it. One short paragraph. Say it from their side of the screen. Too thin: added sending of invitations as a list. Right: if you lead a school, you can now paste up to twenty addresses on the Teachers page and invite everybody at once; you see what cannot be sent, and why, before anything goes out.\n\nWhat else changed. A paragraph or a short list, only where it matters to the same reader: something that looks or works differently, something that is gone, and what is not there yet although a reader would expect it. Say a limit plainly. Leave the paragraph out when there is nothing.\n\nThe move. Only when something that worked stops working. Keep the heading exactly as it is. Say first who has to act and who can skip it. Then what stops working and what takes its place, by its exact names. Then the steps, in the order they are done, each with what the reader sees when it worked. End with how they know the whole move is done, and what happens to someone who does nothing. Where many names change, a table of old and new helps; where one does, write the sentence. Too thin: use the new command. Right: this reaches you only if your own code sends invitations; the command that took one address is gone, and the one in its place takes a list, so send a list of one; read the answer for each address, because a refusal is now a reason beside the address and no longer an error; the move is done when your code builds and an address that is already a member comes back with that reason; code that is not changed stops sending invitations.\n\nBefore saving. Read the first paragraph alone and ask whether somebody who uses the product knows what is new for them. Follow The move yourself, as written. Check that nothing is claimed that is not in this release, and leave no placeholder.",
  "page": {
    "id": "template-workstreams-delivery",
    "title": "Delivery page of a workstream",
    "description": "Use it for the note of a release on a workstream's Delivery page: what a person can now do, and what to do where something breaks.",
    "keywords": [
      "workstream",
      "delivery",
      "release",
      "note",
      "the move",
      "breaking change"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § Page templates · § Page kind templates
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

{What a person can now do, and who it is for}

{What else changed, where it matters to them}

## The move

{Who has to act, and who can skip it}

1. {What to do, and what they see when it worked}

{How they know it worked}
