import type { BencodeValue } from "./types";

function decodeString(input: string): [string, string] {
  const colon = input.indexOf(":");
  const length = parseInt(input.slice(0, colon));
  const value = input.slice(colon + 1, colon + 1 + length);
  return [value, input.slice(colon + 1 + length)];
}

function decodeInt(input: string): [number, string] {
  const end = input.indexOf("e");
  return [parseInt(input.slice(1, end)), input.slice(end + 1)];
}

function decodeList(input: string): [BencodeValue[], string] {
  let rest = input.slice(1);
  const list: BencodeValue = [];

  while (rest[0] !== "e") {
    const [value, newRest] = decodeBencode(rest);
    list.push(value);
    rest = newRest;
  }
  return [list, rest.slice(1)];
}

function decodeDict(input: string): [{ [k: string]: BencodeValue }, string] {
  let rest = input.slice(1);
  const dict: { [k: string]: BencodeValue } = {};
  while (rest[0] !== "e") {
    const [key, r1] = decodeString(rest);
    const [value, r2] = decodeBencode(r1);
    dict[key] = value;
    rest = r2;
  }
  return [dict, rest.slice(1)];
}

export function decodeBencode(input: string) {
  if (input[0] === "i") return decodeInt(input);
  if (input[0] === "l") return decodeList(input);
  if (input[0] === "d") return decodeDict(input);
  return decodeString(input);
}
