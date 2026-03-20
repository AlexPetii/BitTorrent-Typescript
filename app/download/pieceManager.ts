import { createHash } from "crypto";
import type { TorrentInfo } from "../torrent/types";

export class PieceManager {
  pieceLength: number;
  pieceHashes: Buffer[];
  totalLength: number;

  constructor(info: TorrentInfo) {
    this.pieceLength = info["piece length"];
    this.totalLength = info.length;

    const pieceBuffer = Buffer.from(info.pieces, "latin1");

    this.pieceHashes = [];

    for (let i = 0; i < pieceBuffer.length; i += 20) {
      this.pieceHashes.push(pieceBuffer.slice(i, i + 20));
    }
  }

  verifyPiece(pieceIndex: number, data: Buffer) {
    const hash = createHash("sha1").update(data).digest();

    return hash.equals(this.pieceHashes[pieceIndex]);
  }
}
