import { encodeObject } from "../bencode/encode";
import { createHash } from "node:crypto";
import type { TorrentInfo } from "./types";

export function calculateInfoHash(info: TorrentInfo): Buffer {
  const encodedInfo = encodeObject(info);
  return createHash("sha1").update(Buffer.from(encodedInfo, "latin1")).digest();
}
