import { getPeers } from "../tracker/httpTracker";
import { PeerConnection } from "../peers/peerConnection";
import { makeHandshake } from "../peers/handshake";
import { PeerMessage, interested, request } from "../peers/messages";
import { PieceManager } from "./pieceManager";
import { randomBytes } from "crypto";
import fs from "fs";

const BLOCK_SIZE = 16384;

export class DownloadManager {
  constructor(private torrent: any, private output: string) {}

  async start() {
    const peerId = randomBytes(20);
    fs.writeFileSync(this.output, "");

    const peers = await getPeers(
      this.torrent.announce,
      this.torrent.infoHash,
      peerId,
      this.torrent.length
    );

    const peer = peers[0];
    const conn = new PeerConnection(peer.ip, peer.port);

    await conn.connect();

    conn.send(makeHandshake(this.torrent.infoHash, peerId));

    const pieceManager = new PieceManager(this.torrent.info);

    let currentPiece = 0;
    let blocks: Buffer[] = [];
    let incomingBuffer = Buffer.alloc(0);
    let isHandshakeDone = false;

    const getCurrentPieceLength = () =>
      Math.min(
        pieceManager.pieceLength,
        this.torrent.info.length - currentPiece * pieceManager.pieceLength
      );

    const requestNextBlock = (downloaded: number) => {
      const remaining = getCurrentPieceLength() - downloaded;

      if (remaining <= 0) {
        return;
      }

      conn.send(request(currentPiece, downloaded, Math.min(BLOCK_SIZE, remaining)));
    };

    const handleMessage = (id: number, payload: Buffer) => {
      if (id === PeerMessage.BITFIELD) {
        conn.send(interested());
        return;
      }

      if (id === PeerMessage.UNCHOKE) {
        requestNextBlock(0);
        return;
      }

      if (id !== PeerMessage.PIECE) {
        return;
      }

      const pieceIndex = payload.readUInt32BE(0);
      const begin = payload.readUInt32BE(4);
      const block = payload.subarray(8);

      if (pieceIndex !== currentPiece) {
        return;
      }

      if (begin !== blocks.reduce((sum, chunk) => sum + chunk.length, 0)) {
        return;
      }

      blocks.push(block);

      const downloaded = blocks.reduce((sum, chunk) => sum + chunk.length, 0);
      const pieceLength = getCurrentPieceLength();

      if (downloaded < pieceLength) {
        requestNextBlock(downloaded);
        return;
      }

      const pieceBuffer = Buffer.concat(blocks);

      if (!pieceManager.verifyPiece(currentPiece, pieceBuffer)) {
        console.log("Piece hash mismatch");
        blocks = [];
        requestNextBlock(0);
        return;
      }

      fs.appendFileSync(this.output, pieceBuffer);

      currentPiece++;
      blocks = [];

      if (currentPiece >= pieceManager.pieceHashes.length) {
        console.log("Download complete");
        process.exit(0);
      }

      requestNextBlock(0);
    };

    conn.onData(data => {
      incomingBuffer = Buffer.concat([incomingBuffer, data]);

      if (!isHandshakeDone) {
        if (incomingBuffer.length < 68) {
          return;
        }

        incomingBuffer = incomingBuffer.subarray(68);
        isHandshakeDone = true;
      }

      while (incomingBuffer.length >= 4) {
        const messageLength = incomingBuffer.readUInt32BE(0);

        if (incomingBuffer.length < messageLength + 4) {
          return;
        }

        if (messageLength === 0) {
          incomingBuffer = incomingBuffer.subarray(4);
          continue;
        }

        const id = incomingBuffer[4];
        const payload = incomingBuffer.subarray(5, 4 + messageLength);
        incomingBuffer = incomingBuffer.subarray(4 + messageLength);

        handleMessage(id, payload);
      }
    });
  }
}
