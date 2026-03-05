import { Socket, createConnection } from "net";
import { makeHandshake } from "./handshake";

export class PeerConnection {
  socket: Socket;
  constructor(ip: string, port: number) {
    this.socket = createConnection(port, ip);
  }

  handshake(infoHash: Buffer, peerId: Buffer) {
    this.socket.write(makeHandshake(infoHash, peerId));
  }
}
