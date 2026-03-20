import { decodeBencode } from "../bencode/decode";
import type { BencodeValue } from "../bencode/types";

type TrackerResponse = {
  peers: string;
  [key: string]: BencodeValue;
};

function encodeTrackerBytes(value: Buffer): string {
  return Array.from(value, byte =>
    `%${byte.toString(16).toUpperCase().padStart(2, "0")}`
  ).join("");
}

export async function getPeers(
  announce: string,
  infoHash: Buffer,
  peerId: Buffer,
  left: number
): Promise<{ ip: string; port: number }[]> {
  const params = new URLSearchParams({
    port: "6881",
    uploaded: "0",
    downloaded: "0",
    left: left.toString(),
    compact: "1",
  });

  const trackerUrl =
    `${announce}?info_hash=${encodeTrackerBytes(infoHash)}` +
    `&peer_id=${encodeTrackerBytes(peerId)}` +
    `&${params.toString()}`;

  const res = await fetch(trackerUrl);
  const buffer = Buffer.from(await res.arrayBuffer());

  const [decoded] = decodeBencode(buffer.toString("latin1"));

  if (typeof decoded !== "object" || decoded === null || Array.isArray(decoded)) {
    throw new Error("Tracker returned an invalid response");
  }

  const trackerResponse = decoded as TrackerResponse;

  if (typeof trackerResponse.peers !== "string") {
    throw new Error("Tracker returned no peers");
  }

  const peers: { ip: string; port: number }[] = [];
  const peersBuffer = Buffer.from(trackerResponse.peers, "latin1");

  for (let i = 0; i < peersBuffer.length; i += 6) {
    peers.push({
      ip: `${peersBuffer[i]}.${peersBuffer[i + 1]}.${peersBuffer[i + 2]}.${peersBuffer[i + 3]}`,
      port: peersBuffer.readUInt16BE(i + 4),
    });
  }

  return peers;
}
