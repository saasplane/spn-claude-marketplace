// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The guide page — stages, and steps that number themselves · § The index of artifacts — one page that opens every other
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The shells of the two produced pages `docs index write` and `docs guide write` fill. The book keeps no HTML template (F2.14), so each shell is
// held here, in the tool's own code, the way `docs page add` holds its skeletons. A shell holds structure and no rule: the head, the side or the
// steps, the block of data, and the lines that load the shared stylesheet and script, which the writers replace at the newest cut.

export const INDEX_SHELL = `<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/04-docs/05-pages.md § The index of artifacts — one page that opens every other · § One stylesheet, served in versions
     This shell holds the structure of the index of a repository's artifacts and states no rule: the side with
     its head card, its tree, the folded column's group marks, the bar above the frame, the frame, the block of data that holds the tree, and the lines that load the shared stylesheet
     and the index's script. \`docs index\` writes the tree from the pages on disk. The sections above state
     every rule. -->
<!-- Placeholders:
     {{PAGE-LISTS}} What this page lists, in one sentence.
     {{UP-HREF}} THE ADDRESS OF THE CONCEPT PAGE: base, then the path of the Concept page
     {{BASE-PATH}} BASE: the path from this page to the pages, ending in a slash. It is empty when this page sits in docs/artifacts.
     {{PATH-BASE}} PATH: from base to the page. The Concept page sits in docs/.
     {{DOMAIN-HAS}} DOMAIN: it has one overview, so it opens that overview
     {{OVERVIEW-TITLE}} OVERVIEW: its title
     {{PATH-BASE-2}} PATH: from base to the page. An overview sits in docs/, in the folder of its domain.
     {{CONSTRUCT-TITLE}} CONSTRUCT: its title
     {{PATH-BASE-3}} PATH: from base to the page. A construct sits in the constructs/ folder of its domain.
     {{DOMAIN-HAS-2}} DOMAIN: it has more than one overview, so it is a folder
     {{PATH-BASE-4}} PATH: from base to the page.
     {{PATH-BASE-5}} PATH: from base to the page. A report sits in reports/. -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Index Template</title>
<!-- spn:doc
{"id": "{{slug}}", "variant": "index", "title": "{{NAME}}", "summary": "{{PAGE-LISTS}}"}
-->
<link rel="stylesheet" href="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.17.6/docs-language.css" integrity="sha384-xIw5L/RfpVKrPhSyfPvdYyPA0BwCPMBWU75DnZK51/WZd0nu73vhL4sps3hMxGya" crossorigin="anonymous">
<div class="sds-index" id="index">
  <aside class="sds-index-side" id="index-side">
    <div class="sds-rail-head">
      <a class="sds-rail-brand" href="index.html" title="Open the first page of {{NAME OF THE REPOSITORY}}" aria-label="Open the first page of {{NAME OF THE REPOSITORY}}">
        <span class="sds-rail-mark"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/></svg></span>
        <span class="sds-rail-words"><span class="sds-rail-name">{{NAME OF THE REPOSITORY}}</span><span class="sds-rail-place">{{WORKSPACE}} · {{REPOSITORY}}</span></span>
      </a>
      <button type="button" class="sds-index-toggle" id="index-toggle" aria-expanded="true" aria-controls="index-tree" aria-label="Show or hide the tree of pages" title="Hide the tree"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/></svg></button>
    </div>
    <nav class="sds-tree" id="index-tree" aria-label="Pages"></nav>
    <div class="sds-rail-marks" id="index-marks" aria-label="Groups of pages"></div>
    <noscript><p class="sds-index-note">This index needs its script to list the pages. Start at <a href="{{UP-HREF}}">the Concept page</a>.</p></noscript>
  </aside>
  <main class="sds-index-main">
    <div class="sds-pagebar" id="index-bar" aria-label="The page on screen"></div>
    <div class="sds-panes" id="index-panes"></div>
  </main>
</div>

<!-- THE TREE. THE BUILD WRITES THIS BLOCK FROM THE PAGES ON DISK. NOBODY TYPES IT. The short tree below shows
     its shape and no more. A folder has \`label\` and \`children\`. A page has \`label\`, \`kind\` and \`path\`, and
     it is listed by its own name. \`kind\` is kept for a reader of the data, and the tree does not show it.
     THE GROUPS are Docs, Guides and Reports, in that order. The build leaves out a group that holds nothing,
     so a real page shows Guides or Reports only when the repository has one. All three are kept here, so
     the shape is shown. A group may also carry a \`note\`, which is one line shown under its pages.
     AN AREA is a folder. Where a repository has no areas, its domains sit under Docs.
     A DOMAIN WITH ONE OVERVIEW carries that overview's \`path\`. Its \`label\` is the domain's name, and its
     \`title\` is the overview's own, which names it in the bar. Its \`children\` are the constructs of the domain. The
     script shows it as a group of the domain's name whose first page is the overview, named Overview, because a
     row does one thing: a group row folds, a page row opens.
     A DOMAIN WITH MORE THAN ONE OVERVIEW is a folder. Each overview is an entry under it, by its own name,
     and its \`children\` are the constructs it links, which the build reads from the page.
     A construct that no overview of its domain links comes last in its domain.
     The build marks each domain \`folded\`, so it starts closed. No domain is marked here, so the whole short
     tree is seen.
     \`base\` is the one slot here that a person fills: it is the one place the path to the pages is kept. The
     real index sits at docs/artifacts/index.html, and there \`base\` is empty. An entry whose address still
     holds a slot shows a note that says the page is a slot, and nothing is loaded. -->
<script type="application/json" id="index-data">
{
 "base": "{{BASE-PATH}}",
 "groups": [
  {
   "label": "Docs",
   "children": [
    {
     "label": "{{CONCEPT PAGE: its title}}",
     "kind": "overview",
     "path": "{{PATH-BASE}}"
    },
    {
     "label": "{{AREA}}",
     "children": [
      {
       "label": "{{DOMAIN-HAS}}",
       "title": "{{OVERVIEW-TITLE}}",
       "kind": "overview",
       "path": "{{PATH-BASE-2}}",
       "children": [
        {
         "label": "{{CONSTRUCT-TITLE}}",
         "kind": "construct",
         "path": "{{PATH-BASE-3}}"
        }
       ]
      },
      {
       "label": "{{DOMAIN-HAS-2}}",
       "children": [
        {
         "label": "{{OVERVIEW-TITLE}}",
         "kind": "overview",
         "path": "{{PATH-BASE-2}}",
         "children": [
          {
           "label": "{{CONSTRUCT-TITLE}}",
           "kind": "construct",
           "path": "{{PATH-BASE-3}}"
          }
         ]
        },
        {
         "label": "{{OVERVIEW-TITLE}}",
         "kind": "overview",
         "path": "{{PATH-BASE-2}}",
         "children": [
          {
           "label": "{{CONSTRUCT-TITLE}}",
           "kind": "construct",
           "path": "{{PATH-BASE-3}}"
          }
         ]
        }
       ]
      }
     ]
    }
   ]
  },
  {
   "label": "Guides",
   "children": [
    {
     "label": "{{GUIDE: its title}}",
     "kind": "guide",
     "path": "{{PATH-BASE-4}}"
    }
   ]
  },
  {
   "label": "Reports",
   "children": [
    {
     "label": "{{REPORT: its title}}",
     "kind": "report",
     "path": "{{PATH-BASE-5}}"
    }
   ]
  }
 ]
}
</script>
<script src="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.17.6/docs-index.js" integrity="sha384-v/QmXBUa53+BRBWdxh3erwPoYJ0SRcA7nvhAUvLG0uAK0yzDADzRxu5GerfXffNb" crossorigin="anonymous"></script>
`;

export const GUIDE_SHELL = `<!-- RESTATES: spn-foundation docs/04-capabilities/01-devex/04-workspace/04-docs/05-pages.md § The guide page — stages, and steps that number themselves · § One stylesheet, served in versions
     This file holds the structure of a guide page and states no rule: the sections in order with their ids, a
     stage and its steps, the slots, and the two lines that load the shared stylesheet and script.
     \`docs guide\` produces a page from this file and a guide's markdown. The sections above state every rule. -->
<!-- Placeholders:
     {{TITLE}} the page's heading, the promise the page makes: the \`<h1>\` only
     {{NAME}} the page's short name, at most three words (RULE.DEVEX.WORKSPACE.517): the block's title, written in the \`<title>\`, the outline's title, the eyebrow's last segment, the breadcrumb of a page below it and the page's entry in an index
     {{SUMMARY}} The Description's first sentence, word for word.
     {{UP-HREF}} THE ADDRESS OF THE CONCEPT PAGE: base, then the path of the Concept page, ending in .html: the eyebrow&rsquo;s second level links it
     {{SUBTITLE}} THE SUBTITLE: the task, in one plain sentence.
     {{LEAD}} THE DESCRIPTION, one paragraph: what this guide walks you through, in everyday words; who it is for; then one short sentence on how it runs.
     {{HAVE-END}} WHAT YOU HAVE AT THE END, in the reader's own terms: what runs, what exists, what you can do next.
     {{HOW-GUIDE}} HOW THE GUIDE RUNS: how many stages, and how long it takes. Say who should not follow it, if anybody.
     {{MUST-TRUE}} WHAT MUST BE TRUE FIRST, in one sentence: the machine, the access, the state of the repository.
     {{TOOL-KEY}} a tool, a key or a running thing
     {{COMMAND-ANSWERS}} one command that answers yes or no
     {{STAGE-NAMED}} STAGE, named as what is true when it ends
     {{SENTENCE-STAGE}} One sentence: what this stage gets you. Each subsection below is one step. A step numbers itself, so no number is typed.
     {{STEP-NAMED}} STEP, named as what you do
     {{WHY-SENTENCE}} WHY, in one sentence.
     {{COMMAND-TYPE}} the command, as you type it
     {{SEE-WHEN}} WHAT YOU SEE when it worked: the line, the file or the page.
     {{NEXT-STAGE}} THE NEXT STAGE. The count of steps runs on from the stage before.
     {{SENTENCE-STAGE-2}} One sentence: what this stage gets you. -->
<meta charset="utf-8">
<title>{{NAME}}</title>
<!-- spn:doc
{"id": "{{slug}}", "variant": "guide", "title": "{{NAME}}", "lenses": ["{{LENS}}"], "summary": "{{SUMMARY}}"}
-->
<link rel="stylesheet" href="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.17.6/docs-language.css" integrity="sha384-xIw5L/RfpVKrPhSyfPvdYyPA0BwCPMBWU75DnZK51/WZd0nu73vhL4sps3hMxGya" crossorigin="anonymous">
<div class="sds-page sds-guide">

<nav class="sds-rail" id="rail">
  <div class="sds-rail-title">{{NAME}}</div>
</nav>
<div class="sds-wrap">
<header class="sds-masthead">
  <div class="sds-eyebrow"><span class="sds-line1">{{WORKSPACE}} &middot; <a href="{{UP-HREF}}">{{LOCATION}}</a> &middot; {{NAME}}</span><span class="sds-line"><span class="sds-label">Type:</span> <span class="sds-badge sds-type">Guide</span><span class="sds-separator">|</span><span class="sds-label">For:</span> <span class="sds-audience"><span class="sds-badge sds-lens">{{ROLE}}</span><span class="sds-badge sds-lens">{{ROLE}}</span></span></span></div>
  <h1>{{TITLE}}</h1>
  <p class="sds-subtitle">{{SUBTITLE}}</p>
  <p class="sds-standfirst">{{LEAD}}</p>
</header>

<section id="s0">
  <div class="sds-section-head"><h2>Overview</h2></div>
  <p>{{HAVE-END}}</p>
  <p>{{HOW-GUIDE}}</p>
</section>

<section id="s1">
  <div class="sds-section-head"><h2>Before you start</h2></div>
  <p>{{MUST-TRUE}}</p>
  <div class="sds-scroll"><table>
    <thead><tr><th>You need</th><th>How to check it</th></tr></thead>
    <tbody>
      <tr><td>{{TOOL-KEY}}</td><td><code>{{COMMAND-ANSWERS}}</code></td></tr>
      <tr><td>{{&hellip; one line for each}}</td><td><code>{{&hellip;}}</code></td></tr>
    </tbody>
  </table></div>
</section>

<section id="s2">
  <div class="sds-section-head"><h2>{{STAGE-NAMED}}</h2></div>
  <p>{{SENTENCE-STAGE}}</p>
  <div class="sds-step">
    <h3 id="step-a">{{STEP-NAMED}}</h3>
    <p>{{WHY-SENTENCE}}</p>
    <pre>{{COMMAND-TYPE}}</pre>
    <div class="sds-step-see"><span class="sds-label">What you see</span><p>{{SEE-WHEN}}</p></div>
  </div>
  <div class="sds-step">
    <h3 id="step-b">{{STEP}}</h3>
    <p>{{WHY-SENTENCE}}</p>
    <pre>{{the command}}</pre>
    <div class="sds-step-see"><span class="sds-label">What you see</span><p>{{WHAT YOU SEE.}}</p></div>
  </div>
</section>

<section id="s3">
  <div class="sds-section-head"><h2>{{NEXT-STAGE}}</h2></div>
  <p>{{SENTENCE-STAGE-2}}</p>
  <div class="sds-step">
    <h3 id="step-c">{{STEP}}</h3>
    <p>{{WHY-SENTENCE}}</p>
    <pre>{{the command}}</pre>
    <div class="sds-step-see"><span class="sds-label">What you see</span><p>{{WHAT YOU SEE.}}</p></div>
  </div>
</section>

<section id="s4">
  <div class="sds-section-head"><h2>Next — Where to go next</h2></div>
  <div class="sds-tiles">
    <a class="sds-tile sds-door" href="#"><span class="sds-door-kicker">{{the next task a reader has}}</span><span class="sds-door-title">{{the guide or the page for it}}<span class="sds-door-arrow" aria-hidden="true">&rarr;</span></span></a>
    <a class="sds-tile sds-door" href="#"><span class="sds-door-kicker">{{what to do when a step fails}}</span><span class="sds-door-title">{{&hellip;}}<span class="sds-door-arrow" aria-hidden="true">&rarr;</span></span></a>
  </div>
</section>

</div>
</div>


<script src="https://saasplane.github.io/spn-claude-marketplace/assets/docs/1.17.6/docs-page.js" integrity="sha384-iPpsY+ss7BSRhGkcGZ7+eggtMz/gaUAKAzQy/tGtRyGiIVxyYU8Jt1PPy4kVeLjN" crossorigin="anonymous"></script>
`;
