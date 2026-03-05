import { Torrent } from "../torrent/torrent";

export class DownloadManager {
  constructor(private torrent: Torrent) {}

  start() {
    console.log("Downloading: ", this.torrent.infoHash.toString("hex"));
  }
}
