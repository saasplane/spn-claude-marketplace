// RESTATES: the contract's workstream types (SPDevExWorkstreamArc, SPDevExWorkstreamRow, SPDevExWorkstreamQuestion, SPDevExWorkstreamSuggestion)
// The chapter is the source of truth; a rule change is edited there first, then here, in the same change.
//
// THE WIRE FORM OF A WORKSTREAM'S RECORDS, translated once at the file's edge. The scripts keep working on the shapes they always
// read in memory (an arc `N017`, a row `state: "landed"`); a record is written in the contract's form — an arc's `type` and `number`, a
// question's `arcType` and `arc`, a status in capitals, `proposes` and `provedBy` as numbers, and a row carrying no `parent` where it
// would only repeat its arc — and read back from either form, so a workstream written the old way stays open and readable.

/** An arc's address, as `workstream-schema.ts` spells it; held here so the two files do not import each other. */
const ARC_ID = /^(?:N\d+[a-z]?|ideate|follow-ups)$/;

/** The contract's `SPDevExWorkstreamArcType`. */
export type ArcTypeWire = "IDEATE" | "BUILD" | "FOLLOW_UPS";

type Loose = Record<string, unknown>;
const isObject = (value: unknown): value is Loose => typeof value === "object" && value !== null && !Array.isArray(value);

/** An arc's type and number from its address: `N017` is BUILD 17, `ideate` IDEATE, `follow-ups` FOLLOW_UPS. A letter after the number is not held by a number, so the caller keeps the address then. */
export function arcParts(arc: string): { type: ArcTypeWire; number: number | null; exact: boolean } {
  if (arc === "ideate") return { type: "IDEATE", number: null, exact: true };
  if (arc === "follow-ups") return { type: "FOLLOW_UPS", number: null, exact: true };
  const found = /^N(\d+)([a-z]?)$/.exec(arc);
  if (!found) return { type: "BUILD", number: null, exact: false };
  return { type: "BUILD", number: Number(found[1]), exact: found[2] === "" };
}

/** An arc's address from its type and number: the folder name, and `N017` for the display. */
export function arcAddressOf(type: unknown, number: unknown): string | null {
  if (type === "IDEATE") return "ideate";
  if (type === "FOLLOW_UPS") return "follow-ups";
  if (type === "BUILD" && typeof number === "number" && Number.isInteger(number) && number >= 0) return `N${String(number).padStart(3, "0")}`;
  return null;
}

/** A build arc's address from a number (`17` is `N017`); an address already written is kept. */
const addressOfNumber = (value: unknown): unknown => typeof value === "number" && Number.isInteger(value) ? `N${String(value).padStart(3, "0")}` : value;
/** A build arc's number from an address (`N017` is `17`); anything that is not a plain build address is kept. */
const numberOfAddress = (value: unknown): unknown => {
  if (typeof value !== "string") return value;
  const found = /^N(\d+)$/.exec(value);
  return found ? Number(found[1]) : value;
};

const upper = (value: unknown): unknown => typeof value === "string" ? value.toUpperCase().replace(/-/g, "_") : value;
const lower = (value: unknown): unknown => typeof value === "string" ? value.toLowerCase().replace(/_/g, "-") : value;

/** A record with the first of `from` renamed `to`, keeping its place among the fields. */
function renamed(record: Loose, from: string, to: string, change: (value: unknown) => unknown): Loose {
  const out: Loose = {};
  for (const [key, value] of Object.entries(record)) {
    if (key === from) out[to] = change(value);
    else if (key === to && from in record) continue;
    else out[key] = value;
  }
  return out;
}

// ---------------------------------------------------------------------------- an arc's state.json

/** An arc's data as the scripts work on it, from the file read as JSON: either form reads, and the old form is returned as it is. */
export function arcFromWire(raw: unknown): unknown {
  if (!isObject(raw)) return raw;
  let data: Loose = { ...raw };
  if (typeof data.arc !== "string") {
    const address = arcAddressOf(data.type, data.number);
    if (address) data = { arc: address, ...data };
  }
  const arc = typeof data.arc === "string" ? data.arc : "";
  if (Array.isArray(data.proposes)) data.proposes = data.proposes.map(addressOfNumber);
  if (Array.isArray(data.rows)) data.rows = data.rows.map((row) => rowFromWire(row, arc));
  if ("type" in data || "number" in data) { delete data.type; delete data.number; }
  return data;
}

/** An arc's data as it is written: the contract's `type` and `number` where the address holds them, `proposes` as numbers, each row in its own form. */
export function arcToWire<T extends Loose>(data: T): Loose {
  const arc = typeof data.arc === "string" ? data.arc : "";
  const { type, number, exact } = arcParts(arc);
  const out: Loose = { schemaVersion: data.schemaVersion, type, number };
  for (const [key, value] of Object.entries(data)) {
    if (key === "schemaVersion" || key === "type" || key === "number") continue;
    // The address is the type and the number; a lettered address (`N007a`) is not a number and keeps it.
    if (key === "arc") { if (!exact) out.arc = value; continue; }
    if (key === "proposes" && Array.isArray(value)) { out.proposes = value.map(numberOfAddress); continue; }
    if (key === "rows" && Array.isArray(value)) { out.rows = value.map((row) => rowToWire(row, arc)); continue; }
    out[key] = value;
  }
  return out;
}

/** A row as the scripts work on it: `parent` the arc where none is written, `state` lower case, `provedBy` an address. */
function rowFromWire(row: unknown, arc: string): unknown {
  if (!isObject(row)) return row;
  let out: Loose = { ...row };
  if ("status" in out && !("state" in out)) out = renamed(out, "status", "state", lower);
  if ("kind" in out) out.kind = lower(out.kind);
  if ("provedBy" in out) out.provedBy = addressOfNumber(out.provedBy);
  if (!("parent" in out) && arc) {
    const { id, ...rest } = out;
    out = { id, parent: arc, ...rest };
  }
  return out;
}

/** A row as it is written: a `parent` that is the arc is dropped, `status` and `kind` in capitals, `provedBy` a number. */
function rowToWire(row: unknown, arc: string): unknown {
  if (!isObject(row)) return row;
  let out: Loose = { ...row };
  if (out.parent === arc) delete out.parent;
  if ("state" in out) out = renamed(out, "state", "status", upper);
  if ("kind" in out) out.kind = upper(out.kind);
  if ("provedBy" in out) out.provedBy = numberOfAddress(out.provedBy);
  return out;
}

// ---------------------------------------------------------------------------- questions.jsonl and suggestions.jsonl

/** A question as the scripts work on it: its `arc` an address, its `state` lower case. */
function questionFromWire(raw: Loose): Loose {
  let out: Loose = { ...raw };
  if ("arcType" in out) {
    const address = arcAddressOf(out.arcType, out.arc);
    const { arcType: _type, ...rest } = out;
    out = address ? { ...rest, arc: address } : rest;
  }
  if ("status" in out && !("state" in out)) out = renamed(out, "status", "state", lower);
  // A QUESTION IS OPEN, ANSWERED OR DROPPED (RULE.DEVEX.WORKSPACE.791); a record written before the rename says `withdrawn`, and it reads as dropped.
  if (out.state === "withdrawn") out.state = "dropped";
  return out;
}

/** A question as it is written: `arcType` and `arc` (a number, null for the ideate and follow-ups arcs), `status` in capitals. */
function questionToWire(record: Loose): Loose {
  const out: Loose = {};
  for (const [key, value] of Object.entries(record)) {
    if (key === "arc" && typeof value === "string" && ARC_ID.test(value)) {
      const { type, number, exact } = arcParts(value);
      out.arcType = type;
      out.arc = exact ? number : value;
    } else if (key === "state") out.status = upper(value);
    else out[key] = value;
  }
  return out;
}

/** A suggestion as the scripts work on it: `state` lower case. */
const suggestionFromWire = (raw: Loose): Loose => "status" in raw && !("state" in raw) ? renamed(raw, "status", "state", lower) : raw;
/** A suggestion as it is written: `status` in capitals. */
const suggestionToWire = (record: Loose): Loose => "state" in record ? renamed(record, "state", "status", upper) : record;

/** The wire translation of a line of a file, by the file's own name; a file whose lines have none is returned as read. */
export function lineFromWire(file: string, line: unknown): unknown {
  if (!isObject(line)) return line;
  if (file === "questions.jsonl") return questionFromWire(line);
  if (file === "suggestions.jsonl") return suggestionFromWire(line);
  return line;
}

/** The line as it is written to the file of that name. */
export function lineToWire(file: string, line: unknown): unknown {
  if (!isObject(line)) return line;
  if (file === "questions.jsonl") return questionToWire(line);
  if (file === "suggestions.jsonl") return suggestionToWire(line);
  return line;
}
