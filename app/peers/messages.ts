function decodedPeerMessage(buffer: Buffer) {
  return {
    messageLength: buffer.readInt32BE(0),
    messageType: buffer.readIntBE(4, 1),
    payload: buffer.subarray(5),
  };
}
export { decodedPeerMessage };
