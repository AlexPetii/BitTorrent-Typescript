export function makeHandshake(infoHash: Buffer, peerId: Buffer) {
  const protocol = "BitTorrent protocol";

  const buffer = Buffer.alloc(49 + protocol.length);

  buffer.writeUInt8(protocol.length, 0);
  buffer.write(protocol, 1);

  infoHash.copy(buffer, 28);
  peerId.copy(buffer, 48);

  return buffer;
}