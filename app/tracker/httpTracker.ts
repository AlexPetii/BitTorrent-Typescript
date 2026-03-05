export async function getPeers(
  announce: string,
  infoHash: Buffer,
  peerId: Buffer,
  left: number
): Promise<{ ip: string; port: number }[]> {
  const params = new URLSearchParams({
    info_hash: [...infoHash]
      .map((b) => `%${b.toString(16).padStart(2, "0")}`)
      .join(""),
    peer_id: peerId.toString("hex"),
    port: "6881",
    uploaded: "0",
    downloaded: "0",
    left: left.toString(),
    compact: "1",
  });

  const res = await fetch(`${announce}?${params}`);
  const data = Buffer.from(await res.arrayBuffer());

  const peers: { ip: string; port: any }[] = [];
  for (let i = 0; i < data.length; i += 6) {
    peers.push({
      ip: `${data[i]}.${data[i + 2]}.${data[i + 3]}`,
      port: data.readBigInt64BE(i + 4),
    });
  }
  return peers;
}
