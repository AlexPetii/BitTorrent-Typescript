import net from "net";

export class PeerConnection {
  socket!: net.Socket;

  constructor(public ip: string, public port: number) {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = net.createConnection(this.port, this.ip);

      this.socket.once("connect", () => {
        resolve();
      });

      this.socket.on("error", reject);
    });
  }

  send(data: Buffer) {
    this.socket.write(data);
  }

  onData(cb: (data: Buffer) => void) {
    this.socket.on("data", cb);
  }
}
