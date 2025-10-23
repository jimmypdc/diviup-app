import crypto from "crypto";

export async function getSignedPutUrl(key: string, contentType: string) {
  const fake = `https://s3.local/${encodeURIComponent(key)}?ct=${encodeURIComponent(contentType)}&sig=${crypto.randomBytes(8).toString("hex")}`;
  return fake;
}
