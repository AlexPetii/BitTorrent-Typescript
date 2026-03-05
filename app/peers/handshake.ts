export function makeHandshake(infoHash: Buffer, peerId: Buffer): Buffer {
  const protocol = Buffer.from("BitTorrrent protocol");
  return Buffer.concat([
    Buffer.from([protocol.length]),
    protocol,
    Buffer.alloc(8),
    infoHash,
    peerId,
  ]);
}
