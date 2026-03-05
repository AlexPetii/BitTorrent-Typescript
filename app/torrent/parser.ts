import { readFileSync } from "node:fs";
import { decodeBencode } from "../bencode/decode";
import type { TorrentFile } from "./types";

export function parseTorrentFile(path: string): TorrentFile {
  const raw = readFileSync(path, "latin1");
  const [decoded] = decodeBencode(raw);

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    !("announce" in decoded) ||
    !("info" in decoded)
  ) {
    throw new Error("Invalid torrent file");
  }

  return decoded as TorrentFile;
}
