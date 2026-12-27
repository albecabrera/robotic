export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

/** Capital letters only, with umlauts written out as in the classic cipher. */
export const prepareText = (text: string) =>
  text.toUpperCase().replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/ẞ/g, "SS")

export const shift = (text: string, key: number) =>
  prepareText(text).replace(/[A-Z]/g, (letter) => ALPHABET[(((ALPHABET.indexOf(letter) + key) % 26) + 26) % 26])
