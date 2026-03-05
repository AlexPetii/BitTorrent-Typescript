export type BencodeValue =
  | string
  | number
  | Array<BencodeValue>
  | { [key: string]: string | number | BencodeValue };
