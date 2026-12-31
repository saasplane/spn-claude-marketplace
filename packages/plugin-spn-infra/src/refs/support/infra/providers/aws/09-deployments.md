<!-- spn:plugin
{
  "type": "REFERENCE",
  "restates": {
    "docs": [
      {
        "path": "spn-foundation/docs/04-capabilities/02-support/05-infra/10-providers/aws/09-deployments.md",
        "seen": "118ced2e"
      }
    ]
  }
}
-->

# Deployments

**Source of truth:** the foundation's `docs/04-capabilities/02-support/05-infra/10-providers/aws/09-deployments.md`. Read this as the restatement; that node governs.

## What is not here

**No AWS rendering of the deployments layer exists.** The layer is named in the blueprint order and nothing renders it, because the layers beneath it do not render either. The command exists: `spnutils infra deployments up|rollback|status <spc> --env <env> --cloud`. A person may plan and read status, and only the pipeline's identity applies it, by image digest.

## What to do instead

**An app joins an environment by registering, never by being deployed at.** `spnutils infra app up` registers the app against the layers already standing — its schemas, its certificate binding, and its route: an entry of the local ingress on a machine, and a route on a gateway in a cloud. Locally that is the whole story, and the local provider does it today.

**On AWS, a release rides the delivery pipeline.** The pipeline assumes its deploy role through [`03-session.md`](03-session.md), reads the image the control center's registry already holds, and promotes the digest that was built once. No person puts code into an environment by hand.

**A change to the estate underneath still names its own mode.** `up` and `down` each take exactly one of `--plan` or `--apply`, with no default, and `tofu apply` and `tofu destroy` are never run by hand.

## Only the pipeline applies

**`DEPLOYMENTS` is a layer with a command of its own.** It names where running things sit in the order — after the environment that holds them. A person runs `up --plan` and `status`; `up --apply` and `rollback --apply` belong to the pipeline.

**A hand apply would be a second way to put code into an environment.** Two paths means one of them is the path nobody audits, so the apply stays with the pipeline.
