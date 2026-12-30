// RESTATES: spn-foundation docs/04-capabilities/01-devex/05-workspace/02-workstream/01-workstream.md (RULE.DEVEX.WORKSPACE.806)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// The words that start a server, and the forms that keep it running after the window: read by the check that refuses a server that
// would stop with the window, and by the ledger, which holds a detached server by its process id (RULE.DEVEX.AGENT.218).
//
//   called by: checks/service-outlives.ts, lib/window.ts

/** The programs that serve until they are stopped, by the words that start them. */
export const SERVER = /(?:^|[\s;&|(])(?:(?:npx\s+|pnpm\s+(?:exec\s+|dlx\s+)?|yarn\s+)?(?:vite(?:\s+(?:dev|preview|serve))?(?=\s*(?:$|[&;|>]|--))|next\s+(?:dev|start)|storybook\s+dev|http-server|serve\s+\S)|(?:pnpm|npm|yarn)\s+(?:run\s+)?(?:dev|start|preview|serve)\b|python3?\s+-m\s+http\.server|node\s+\S*(?:serve|server)[\w.-]*\.[cm]?js\b)/;
/** Started so its parent chain leaves the window: detached and disowned, or in a session of its own. */
export const DETACHED = /\bnohup\b[\s\S]*&\s*(?:\n|;|&&)?\s*disown\b|\bsetsid\b/;
/** A lone `&` that puts a command in the background, never `&&`, `>&` or `&>`. */
export const BACKGROUND = /(?<![&>])&(?![&>])/;

/** Whether a command starts a server detached from the window: a server by its words, in a session of its own. */
export const endsDetached = (command: string): boolean => SERVER.test(command) && DETACHED.test(command);

/** The words that start the server in a command, which name it on the ledger. */
export const serverWordsOf = (command: string): string => (SERVER.exec(command)?.[0] ?? "server").replace(/^[\s;&|(]+/, "").trim();
