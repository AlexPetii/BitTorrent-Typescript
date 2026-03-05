export type TorrentFile = {
  announce: string;
  info: {
    length: number;
    pieces: string;
    "piece length": number;
  };
};
export type TorrentInfo = {
  length: number;
  pieces: string;
  "piece length": number;
};
