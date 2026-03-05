import type { BencodeValue } from "./types";

export function encodeNumber(num: number) {
  return `i${num}e`;
}
export function encodeString(str: string) {
  return `${str.length}:${str}`;
}

export function encodeList(arr: Array<BencodeValue>) {
  let string = "l";
  for (const value of arr) {
    if (typeof value === "string") {
      string = string + `${encodeString(value)}`;
    }
    if (typeof value === "number") {
      string = string + `${encodeNumber(value)}`;
    }
    if (Array.isArray(value)) {
      string = string + encodeList(value);
    }
    if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      typeof value !== "function"
    ) {
      string = string + encodeObject(value);
    }
  }
  string = string + "e";
  return string;
}

export function encodeObject(obj: {
  [key: string]: string | number | BencodeValue;
}) {
  let string = "";
  for (const key in obj) {
    const keyEncoded = encodeString(key);
    const value = obj[key];
    if (typeof value === "string") {
      string += `${keyEncoded}${encodeString(value)}`;
    }
    if (typeof value === "number") {
      string += `${keyEncoded}${encodeNumber(value)}`;
    }
    if (Array.isArray(value)) {
      string += `${keyEncoded}${encodeList(value)}`;
    }
    if (
      typeof value === "object" &&
      !Array.isArray(value) &&
      typeof value !== "function"
    ) {
      string += `${keyEncoded}${encodeObject(value)}`;
    }
  }

  return `d${string}e`;
}
