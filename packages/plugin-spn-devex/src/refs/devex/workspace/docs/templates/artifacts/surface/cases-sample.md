<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/artifacts/surface/cases-sample.md",
        "section": null,
        "seen": "cae0ff3b"
      }
    ]
  },
  "agentInstructions": null,
  "page": null
}
-->

<!-- A SAMPLE to read before writing the cases of a unit, never to copy from. What makes it good: the first case is the unit as it is mostly used, every state and every choice a person can
     see has one case and only one, the hard cases use real records, and what is left out is said with its reason. -->
# Invitation row

One invitation in the list of an academy: who was asked, where it stands and what the lead can do about it. Use it in a list of invitations. For a person who has already joined, use the member row.

## Usage

The row as a lead meets it most often: waiting, with days left and one action.

::::surface-unit[Waiting]{name=ACDInvitationRow}
:::case[Waiting]{record=zara-to-studio-mira}
1. The email leads, because the person may have no name in the academy yet.
2. The days left are words, never a colour alone.
:::
::::

## States

One case for each state of the contract, and the last day, which is a state to the person reading.

::::surface-unit[States]{name=ACDInvitationRow}
:::case[Ends today]{record=aanya-ahuja-to-studio-mira}
:::
:::case[Accepted]{record=indira-ahuja-to-studio-mira}
:::
:::case[Expired]{record=aanya-alva-to-studio-mira}
1. *Send again* stands only here.
:::
:::case[Withdrawn]{record=aanya-bajaj-to-studio-mira}
:::
::::

## Content

What the row does when the data is hard.

::::surface-unit[Content]{name=ACDInvitationRow}
:::case[Longest email]{record=naina-chatterjee-to-tomas-studio}
1. The email is cut in its middle, so the domain is still read.
:::
::::

## What each case proves

| Prop or state | Shown in | What to look for |
| --- | --- | --- |
| `invitation.state` | Waiting, Accepted, Expired, Withdrawn | the word and the action change together |
| `invitation.expiresAt` | Waiting, Ends today | *4 days left*, then *Ends today* |
| `invitation.email` | Longest email | one line at 390 pixels wide |
| `onWithdraw` | Waiting | asks once before it acts |
| `onSendAgain` | Expired | a new invitation stands under Waiting with seven days |
| `isBusy` | the Playground | the action waits and keeps its width |

**Left out, with the reason.** Loading and an empty list belong to the list and not to a row. Light and dark are the frame's switch and not a case. The `ADMIN` role draws nothing in this row.
