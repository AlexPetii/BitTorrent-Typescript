import { splitIntoChunks } from "./utils/buffer";
import { decodeBencode } from "./bencode/decode";
import { calculateInfoHash } from "./torrent/infoHash";
import { parseTorrentFile } from "./torrent/parser";
import { Torrent } from "./torrent/torrent";
import { DownloadManager } from "./download/downloadManager";

const args = process.argv;

function main() {
  const command = args[2];

  if (!command) {
    console.log("and?");
    return;
  }
  if (command === "decode") {
    const input = args[3];
    if (!input) {
      console.log("What to decode?");
    }
    const decoded = decodeBencode(input);
    console.log(JSON.stringify(decoded, null, 2));
  }
  if (command === "info") {
    const input = args[3];

    if (!input) {
      console.log("Where the info?");
      return;
    }

    const torrentFile = parseTorrentFile(input);
    const infoHash = calculateInfoHash(torrentFile.info);
    const pieceHashes = splitIntoChunks(
      Array.from(Buffer.from(torrentFile.info.pieces, "latin1")),
      20
    ).map((chunk) => Buffer.from(chunk).toString("hex"));

    console.log(`Tracker URL: ${torrentFile.announce}`);
    console.log(`Length: ${torrentFile.info.length}`);
    console.log(`Info Hash: ${infoHash.toString("hex")}`);
    console.log(`Piece Length: ${torrentFile.info["piece length"]}`);
    console.log(`Piece Hashes:`);
    pieceHashes.forEach((h) => console.log(h));
  }
  if (command === "download") {
    const input = args[3];
    const torrentFile = args[4];

    console.log("Starting download...");
    console.log("Torrent:", torrentFile);
    console.log("Output:", input);

    const parsed = parseTorrentFile(torrentFile);
    const torrent = new Torrent(parsed);
    const downloader = new DownloadManager(torrent, input);

    downloader.start();
  }
}

main();
