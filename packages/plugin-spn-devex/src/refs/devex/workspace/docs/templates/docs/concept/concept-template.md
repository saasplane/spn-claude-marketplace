<!-- spn:plugin
{
  "type": "TEMPLATE",
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/05-workspace/04-docs/templates/docs/concept/concept-template.md",
        "section": null,
        "seen": "67a6f86d"
      }
    ]
  },
  "agentInstructions": "Before writing. Read the repository's purpose pages, the overview of each of its domains, and what it publishes. This page says the same as they do, shorter. If you find something here that they do not say, it belongs in them first.\n\nWho reads it. A builder of any kind, on the team or at a partner: an engineer, a product manager, a designer, somebody in operations or security. They were not there when it was decided. They have just arrived and may never read another page. They want to know what this is, whether it is for them and where to go next. They read the title and Overview, scan the headings, and leave through one link. Write you, in plain words, and explain a word of our own where it first appears. Never write a rule's number in a sentence.\n\nChoosing a block. Ask what the reader needs to do at that place. To follow a reason, write sentences. To see how something moves or connects, draw a diagram. To pick out several of one kind, write a list. To compare things on the same points, use a table. When unsure, write sentences.\n\nThe rhythm. Every section is one screen at most: a first sentence that could stand alone, a short paragraph on why it matters, at most one drawing and one list or small table, and one link to the page that tells the rest. The first sentence answers and does not announce. Too thin: this section describes the vision. Right: any good teacher should be able to run a school without becoming an administrator.\n\nOverview. The one idea everything else unpacks. Why. What goes wrong without it, for whom. Vision. What is true once it is in use. Who. Whom it serves, and whom it does not. What. What it does, what it owns and what it refuses, as a short list, and where it stands among its neighbours. How. How it is done, in the order a reader would meet the steps. Goals. What it is judged by, with no figures that will be out of date.\n\nDomains. What the repository holds: one drawing of the domains, then each domain with its one line and its link. Where the domains divide further, each domain is a ### with a sentence and its parts.\n\nStart here. The two or three pages to read first, for each kind of reader.\n\nAfter Start here. What the repository owes besides, such as how it is released and what it publishes, then whatever is still open. Leave out what it does not have.\n\nThe page's head. The page opens with a head of its own above the first heading. The title is what the reader gets, in words they would use themselves. The description is one plain sentence of at most 160 characters that says what is true for the reader, with no figure and no slogan. The summary is one paragraph: what the page is, why somebody would read it, and how it runs. Do not repeat any of them under the first heading.\n\nBefore saving. Read the title, the description and the first sentence of every section, and nothing else. Somebody outside the team must be able to say what this is. Leave no placeholder.",
  "page": {
    "id": "template-concept",
    "title": "Concept page",
    "description": "Use it for the one page that tells what a repository is, for somebody who has just arrived.",
    "keywords": [
      "concept",
      "overview",
      "why",
      "vision",
      "who",
      "what",
      "how",
      "goals",
      "domains"
    ]
  }
}
-->

<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/01-corpus.md § Concept parts · 05-pages.md § Masthead and opening · and skills/ideate § Outline
     This file carries rules it does not own. The chapter above is the source of truth.
     A rule change is edited there first, then here, in the same change. Never add a rule here.
     restate-drift.ts reports this copy when its source moves. -->

## Overview

{The one idea the rest unpacks}

{Why it matters} Read [{Purpose}]({link}).

## Why

{What goes wrong without it, for whom}

{What that costs them} Read [Why]({link}).

## Vision

{What is true once it is in use}

{What that changes for somebody who builds on it} Read [Vision]({link}).

## Who

{Whom it serves, and whom it does not} Read [Who]({link}).

## What

{What it is, and where it stands among its neighbours}

- {What it does}
- {What it owns}
- {What it refuses}

Read [What]({link}).

## How

{How it is done, in the order a reader meets the steps} Read [How]({link}).

## Goals

{What it is judged by} Read [Goals]({link}).

## Domains

{How the repository divides}

- [{Domain}]({link}): {what it holds, in one line}

## Start here

- {Kind of reader}: [{page}]({link})
