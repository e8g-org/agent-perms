/*!
 * The single-file release bundle inlines smol-toml (https://github.com/squirrelchat/smol-toml):
 *
 * Copyright (c) Squirrel Chat et al., All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 * 3. Neither the name of the copyright holder nor the names of its contributors
 *    may be used to endorse or promote products derived from this software without
 *    specific prior written permission.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
 * ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
 * WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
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
