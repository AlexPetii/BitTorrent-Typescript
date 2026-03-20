function decodedPeerMessage(buffer: Buffer) {
  return {
    messageLength: buffer.readInt32BE(0),
    messageType: buffer.readIntBE(4, 1),
    payload: buffer.subarray(5),
  };
}

export function interested() {
  const buf = Buffer.alloc(5);

  buf.writeUInt32BE(1, 0);
  buf.writeUInt8(2, 4);

  return buf;
}

export function request(index: number, begin: number, length: number) {
  const buf = Buffer.alloc(17);

  buf.writeUInt32BE(13, 0);
  buf.writeUInt8(6, 4);

  buf.writeUInt32BE(index, 5);
  buf.writeUInt32BE(begin, 9);
  buf.writeUInt32BE(length, 13);

  return buf;
}

export enum PeerMessage {
  CHOKE = 0,
  UNCHOKE = 1,
  INTERESTED = 2,
  BITFIELD = 5,
  REQUEST = 6,
  PIECE = 7
}

export { decodedPeerMessage };