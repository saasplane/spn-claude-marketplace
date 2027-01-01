// `lib/changed-files.ts` — the files a change carries, read from git alone: staged, in the working tree, or since a branch left its base.
// What was not read is always named, with why.
import { join } from "node:path";
import { rmSync, symlinkSync } from "node:fs";
import { LIB } from "../../../helpers/harness.mjs";
import { repository, tally } from "../../../helpers/change-fixture.mjs";

const { FILE_BYTES, readChange } = await import(join(LIB, "changed-files.ts"));
const { ok, done } = tally("changed-files");
const ID = "[MKT.SCRIPTS.835]";
const byName = (read, rel) => read.files.find((one) => one.path === join(read.repository, rel));

console.log("=== what is staged");
{
  const { dir, git, put } = repository("staged", { "a.ts": "one\ntwo\nthree\nfour\n", "gone.ts": "x\n", "old/name.ts": "a\nb\nc\nd\ne\nf\n" });
  put("a.ts", "one\nTWO\nthree\nfour\n++ five\n");
  put("new.ts", "n1\nn2\n");
  put("big.txt", "x".repeat(FILE_BYTES + 1));
  put("blob.bin", "a\0b");
  put("with space é.ts", "s\n");
  symlinkSync("a.ts", join(dir, "link.ts"));
  rmSync(join(dir, "gone.ts"));
  git("mv", "old/name.ts", "moved.ts");
  git("add", "-A");
  put("a.ts", "edited after it was staged\n");
  const read = readChange(dir, { from: "staged" });
  const a = byName(read, "a.ts");
  ok(`${ID} a changed file carries the staged text, the text before, and its added lines`, a?.after === "one\nTWO\nthree\nfour\n++ five\n" && a.before === "one\ntwo\nthree\nfour\n" && [...a.addedLines].join() === "2,5" && a.added === "TWO\n\n++ five" && !a.isNewPath, JSON.stringify(a));
  const moved = byName(read, "moved.ts");
  ok(`${ID} a moved file is one file with a new path, its old text before it and no added line`, moved?.isNewPath && moved.before === "a\nb\nc\nd\ne\nf\n" && moved.addedLines.size === 0, JSON.stringify(read.files.map((one) => one.path)));
  ok(`${ID} a name with a space and an accent is read`, byName(read, "with space é.ts")?.after === "s\n");
  ok(`${ID} a deleted file and a link are not there`, !byName(read, "gone.ts") && !byName(read, "link.ts"));
  ok(`${ID} red: a large file, a binary one and a link are named as unread, each with why`, read.unread.length === 3 && read.unread.some((one) => one.why === "a link") && read.unread.some((one) => /past 1024 KB/.test(one.why)) && read.unread.some((one) => one.why === "no text"), JSON.stringify(read.unread));
  ok(`${ID} a new file says its path is new, and a changed one says it is not`, byName(read, "new.ts")?.isNewPath === true && a?.isNewPath === false);
}

console.log("\n=== the files named");
{
  const { dir, put } = repository("named", { "a.ts": "one\n", "b.ts": "one\n" });
  put("a.ts", "one\ntwo\n");
  put("b.ts", "one\ntwo\n");
  put("sub/new.ts", "n\n");
  const named = readChange(dir, { from: "tree", paths: ["a.ts", "sub"] });
  ok(`${ID} only the paths named are read, a file outside the index with them`, named.files.map((one) => one.path.slice(dir.length + 1)).sort().join() === "a.ts,sub/new.ts" && byName(named, "sub/new.ts").before === null, JSON.stringify(named.files));
  const all = readChange(dir, { from: "tree", paths: [] });
  ok(`${ID} with no path named, every tracked change is read and nothing else`, all.files.map((one) => one.path.slice(dir.length + 1)).sort().join() === "a.ts,b.ts");
  const why = (spec) => readChange(dir, { from: "tree", paths: [spec] }).unread.map((one) => one.why).join();
  put(".gitignore", "out/\n"); put("out/built.js", "x\n");
  ok(`${ID} red: a path named that holds no change is unread, with why`, why("README.md") === "no change in it" && why("out/built.js") === "ignored by git" && why("none.ts") === "not there yet", [why("README.md"), why("out/built.js"), why("none.ts")].join());
  ok(`${ID} a pattern and the whole repository name no one path, so neither is called unread`, why("*.none") === "" && why(".") === "", why("*.none"));
  const inside = readChange(join(dir, "sub"), { from: "tree", paths: ["new.ts"] });
  ok(`${ID} a path is read from the folder the command runs in`, inside.files.length === 1 && inside.files[0].path === join(dir, "sub/new.ts"), JSON.stringify(inside));
}

console.log("\n=== a branch against its base");
{
  const { dir, git, put } = repository("branch", { "a.ts": "one\n", "b.ts": "one\n" });
  git("switch", "-q", "-c", "work");
  put("a.ts", "one\ntwo\n"); git("commit", "-q", "-am", "work");
  git("switch", "-q", "main");
  put("b.ts", "one\nbase moved on\n"); git("commit", "-q", "-am", "other");
  const read = readChange(dir, { from: "base", base: "main", head: "work" });
  ok(`${ID} a range holds what the branch did, and nothing the base did since`, read.files.length === 1 && read.files[0].path === join(dir, "a.ts") && read.files[0].added === "two", JSON.stringify(read.files));
  let threw = false;
  try { readChange(dir, { from: "base", base: "no-such-ref", head: "work" }); } catch { threw = true; }
  ok(`${ID} red: a base git does not know throws, so it is never read as an empty change`, threw);
}
done();
