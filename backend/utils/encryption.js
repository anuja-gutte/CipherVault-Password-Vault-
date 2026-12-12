const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";

function getEncryptionKey() {
  const key = process.env.ENCRYPTION_KEY;

  if (!key) {
    throw new Error("ENCRYPTION_KEY is not defined");
  }

  return Buffer.from(key, "hex");
}

function encrypt(text) {
  const key = getEncryptionKey();

  // Generate a random 12-byte IV
  const iv = crypto.randomBytes(12);

  // Create AES-256-GCM cipher
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  // Encrypt the text
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  // Get authentication tag
  const authTag = cipher.getAuthTag();

  return {
    encrypted: encrypted,
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex")
  };
}

function decrypt(encrypted, iv, authTag) {
  const key = getEncryptionKey();

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(authTag, "hex"));

  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}
module.exports = {
  encrypt,
  decrypt
};