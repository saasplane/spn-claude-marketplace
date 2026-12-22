# What these refs are, and how they are arranged

**A ref is a self-contained leaf.** You are holding the plugin and not the book, so everything it restates is written out here, stamped with the version it was read at.

## Only domain folders live here

**`refs/` holds one folder per book domain and nothing else.** A folder under a domain is a group; a file under a group is named for a construct the book states. **A folder's `README.md` is that folder's own subject.**

| Domain | Holds |
| --- | --- |
| [`support/product/`](support/product/) | what a product is, written before any code — its purpose, people, domains, journeys, requirements, design and goals, the repository they live in, and the trackers and research they lean on |
| [`support/analytics/`](support/analytics/) | the few Analytics refs a product's goals lean on — the shape of a figure, the record event, consent and the standard measures — carried here until the analytics workstream decides |

**Data is the spn-apps plugin's.** What a record type, a field and a dataset are, and which of a partner's own lists is a CUSTOM record type, is stated in `refs/support/data/` there, and these refs copy none of it. The `shape` and `brief` skills name it where a partner's lists are mapped.

## What is generated

**Nothing here is generated, because every file is authored and stamped by hand.** The docs tooling stays spn-devex's.
