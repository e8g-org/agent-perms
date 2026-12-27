/**
 * Thin adapter over `smol-toml`: one-line errors naming the line, and a table
 * check that the rest of the package shares.
 */
import { parse, TomlError as SmolTomlError } from "smol-toml";

/** A parsed TOML table: keys to values not validated yet. */
export type TomlTable = Record<string, unknown>;

/** A TOML document that does not parse, including a key or table defined twice. */
export class TomlError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "TomlError";
  }
}

/** Whether a parsed value is a table: `smol-toml` returns dates as objects too. */
export function isTable(value: unknown): value is TomlTable {
  return (
    typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Date)
  );
}

/** Parses a TOML document; throws {@link TomlError} with a `line N: reason` message. */
export function parseToml(text: string): TomlTable {
  try {
    return parse(text);
  } catch (error) {
    if (!(error instanceof SmolTomlError)) throw error;
    // The library appends a multi-line excerpt of the source: keep the reason only.
    const reason = error.message.split("\n", 1)[0].replace(/^Invalid TOML document:\s*/, "");
    throw new TomlError(`line ${error.line}: ${reason}`, { cause: error });
  }
}
