import { calculateInfoHash } from "./infoHash";
import type { TorrentFile, TorrentInfo } from "./types";

export class Torrent {
  infoHash: Buffer;
  announce: string;
  info: TorrentInfo;
  length: number;
  pieceLength: number;
  pieces: { index: number; hash: Buffer; done: boolean }[];

  constructor(file: TorrentFile) {
    this.infoHash = calculateInfoHash(file.info);
    this.announce = file.announce;
    this.info = file.info;
    this.length = file.info.length;
    this.pieceLength = file.info["piece length"];

    const hashes = Buffer.from(file.info.pieces, "latin1");
    this.pieces = [];

    for (let i = 0; i < hashes.length; i += 20) {
      this.pieces.push({
        index: i / 20,
        hash: hashes.subarray(i, i + 20),
        done: false,
      });
    }
  }
}
