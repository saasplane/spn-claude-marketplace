<!-- spn:plugin
{
  "id": "local-release-loop",
  "type": "RUNBOOK",
  "title": "Iterate on local releases, and switch back before anything leaves the machine",
  "stage": "deliver",
  "owner": "spn-apps",
  "version": 1,
  "changedIn": "0.186.0",
  "triggers": [
    "a change must reach the next repository while the developer still reviews",
    "a branch is about to leave the machine: a push others build on, a pull request, a merge, a promotion, a deploy or a --cloud command"
  ],
  "steps": [
    {
      "id": "release-local",
      "do": "In the producer, stage the lockstep set the change touches into the machine store, with only the touched projects' checks run",
      "command": "spnutils apps release --local [--workstream <code>]",
      "rule": "RULE.DEVEX.FUNCTION.131"
    },
    {
      "id": "switch-local",
      "do": "In each consumer, point the working tree at the local build; the switch is a working-tree change and is never committed",
      "command": "spnutils apps pins switch [<repo>[@<version>]] --to local",
      "rule": "RULE.DEVEX.FUNCTION.133"
    },
    {
      "id": "prove-touched",
      "do": "Run only the touched projects' specs and tiers, chosen from what changed, and no whole tier",
      "command": "spnutils repo prove --node <package> --tier <tier>",
      "rule": "RULE.SUPPORT.APPS.371"
    },
    {
      "id": "plugins-local",
      "do": "Where the change is a plugin's, stage the plugins at a local version from the marketplace's worktree",
      "command": "npm run release:plugins -- prepare <version> --local",
      "rule": "RULE.DEVEX.FUNCTION.144"
    },
    {
      "id": "install-local",
      "do": "Install the newest local plugin build into the workspace; a fresh window loads it",
      "command": "spnutils workspace agent-sync --local",
      "rule": "RULE.DEVEX.FUNCTION.144"
    },
    {
      "id": "tool-local",
      "do": "Where the change is a command-line tool's, install its local build globally from the store",
      "command": "spnutils store install <package> <version>",
      "rule": "RULE.DEVEX.FUNCTION.145"
    },
    {
      "id": "review",
      "do": "Bring the apps and sites up for the developer's review as soon as they are built; each round's changes go through the steps above again",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.777"
    },
    {
      "id": "registry-release",
      "do": "After the developer's last review and the final phase's full run, release each producer to the registry in chain order, by its own release runbook",
      "command": null,
      "rule": "RULE.DEVEX.WORKSPACE.777"
    },
    {
      "id": "switch-registry",
      "do": "In each consumer, put the manifest and the lock back from HEAD and pin the released version; it refuses where package.json holds another uncommitted change",
      "command": "spnutils apps pins switch --to registry",
      "rule": "RULE.DEVEX.FUNCTION.143"
    },
    {
      "id": "tool-registry",
      "do": "Put each command-line tool and its set back on the newest published version, or the one named",
      "command": "spnutils store install <package> --registry",
      "rule": "RULE.DEVEX.FUNCTION.145"
    },
    {
      "id": "plugins-registry",
      "do": "Put the workspace back on the published plugins",
      "command": "spnutils workspace agent-sync",
      "rule": "RULE.DEVEX.FUNCTION.144"
    },
    {
      "id": "commit-pins",
      "do": "Commit the pins by path",
      "command": "git commit -F <file> -- <paths>",
      "rule": "RULE.DEVEX.FUNCTION.143"
    },
    {
      "id": "push",
      "do": "Push the branch; the local-pin check refuses a push whose commits name a local build",
      "command": "git push origin <branch>",
      "rule": "RULE.DEVEX.FUNCTION.143"
    }
  ],
  "doneWhen": {
    "check": "local-pin",
    "artifact": "the commits that leave the machine, naming registry versions only"
  },
  "blocking": true,
  "trust": true,
  "restates": {
    "docs": [],
    "decisions": [],
    "files": [
      {
        "path": "spn-foundation/docs/04-capabilities/01-devex/01-lifecycle/runbooks/local-release-loop.md",
        "section": null,
        "seen": "b7b4cb38"
      }
    ]
  }
}
-->

# Iterate on local releases, and switch back before anything leaves the machine

`Runbook: deliver · spn-apps · v1`

While a workstream iterates with the developer, a change reaches the next repository by a local release, and nothing waits on a registry. Before anything leaves the machine, every local pin goes back to a registry release, because nobody else has this machine's store. The stack supplies the commands; this page orders the steps. [Deliver](../05-deliver.md#local-releases--a-build-handed-to-the-next-repository) states the rules, and [the go's three phases](../../05-workspace/02-workstream/01-workstream.md#the-gos-three-phases) say when each half runs.

## Trigger

A change must reach the next repository while the developer still reviews, or a branch is about to leave the machine: a push of a branch others build on, a pull request or a merge into `develop` or `main`, a promotion, a deploy, or any command with `--cloud`.

## Steps

**While iterating, in each repository in chain order:**

1. In the producer, run `spnutils apps release --local`, adding `--workstream <code>` to name the workstream. It stages the lockstep set into the machine store and runs only the checks the change owes.
2. In each consumer, run `spnutils apps pins switch [<repo>[@<version>]] --to local`. The switch is a working-tree change and is never committed. The feature branch's own commits are still pushed for safety, around it.
3. Prove only what the change touched, `spnutils repo prove --node <package> --tier <tier>` for each touched project, and no whole tier.
4. Where the change is a plugin's, run `npm run release:plugins -- prepare <version> --local` in the marketplace's worktree, then `spnutils workspace agent-sync --local`; a fresh window loads the build.
5. Where the change is a command-line tool's, run `spnutils store install <package> <version>`, since a global install applies no overrides.
6. Bring the apps and sites up for review as soon as they are built. Each review round's changes go through steps 1 to 5 again, in the repositories they touch.

**Before anything leaves the machine, after the developer's last review:**

7. Once the final phase's full run is green, release each producer to the registry in chain order, by its own runbook, [candidate-and-release](candidate-and-release.md) for a stack's packages.
8. In each consumer, run `spnutils apps pins switch --to registry`. It puts the manifest and the lock back from `HEAD`, pins the released version, and refuses where `package.json` holds another uncommitted change, naming the file.
9. Put each tool back with `spnutils store install <package> --registry`, and the plugins with `spnutils workspace agent-sync`.
10. Commit the pins by path, `git commit -F <file> -- <paths>`, as [commit-and-push](commit-and-push.md) writes it.
11. Push with `git push origin <branch>`.

## Done when

`local-pin` reads the tree at `HEAD`, which is what a push, a pull request, a merge, a promotion or a `--cloud` command carries, and refuses a `-local` version or a machine-store path in `package.json`, its overrides, `pnpm-workspace.yaml` or the lockfile, naming the files and the switch-back command. An uncommitted local switch does not hold a push. The artifact that counts is the commits that leave the machine, naming registry versions only.

## Why

The developer, 12-29: "as decided can do local releases for this and also dont run full tests for now and give for review early, we will do full run after my review iterations chnages etc..", and then: "that is why we had created local release so can you make sure agent follows it but before pushing to cloud u will need to update and release as otherss wont have ur local releases". Steps 1 to 6 are the first half, and steps 7 to 11 the second.
