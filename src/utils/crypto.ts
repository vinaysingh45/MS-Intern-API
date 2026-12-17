import * as crypto from "crypto";

// Use a static key for AES-256 encryption (can be stored as an environment variable)
const encryptionKey =
  process.env.ENCRYPTION_KEY ||
  "4f1c8a6c81dbf7f5c3b241e2b78b8f3b2f15c2ea9672b8cd1ed15306cc9d1182"; // Ensure this key is 32 bytes long (256 bits)

// Convert the encryptionKey from hexadecimal to a Buffer (directly use the 'hex' encoding)
const encryptionKeyBuffer = Buffer.from(encryptionKey, "hex");

// Function to encrypt data using AES-256-CBC with a static key and internally generated IV
export function encrypt(data: any): string {
  const iv = crypto.randomBytes(16); // Generate a random IV

  const cipher = crypto.createCipheriv("aes-256-cbc", encryptionKeyBuffer, iv);

  let encryptedData = cipher.update(data, "utf8", "base64");
  encryptedData += cipher.final("base64");

  // Combine IV and encrypted data (prepend IV to the encrypted data)
  const ivAndEncryptedData = iv.toString("base64") + ":" + encryptedData;

  return ivAndEncryptedData;
}

// Function to decrypt data using AES-256-CBC with a static key
export function decrypt(encryptedData: string): string {
  try {
    // Split the combined data (IV and encrypted data)
    const [ivBase64, encrypted] = encryptedData.split(":");

    if (!ivBase64 || !encrypted) {
      throw new Error("Invalid encrypted data format");
    }

    // Convert the IV from base64 back to Buffer
    const iv = Buffer.from(ivBase64, "base64");

    // Create a Decipher using AES-256-CBC with the static encryption key and IV
    const decipher = crypto.createDecipheriv(
      "aes-256-cbc",
      encryptionKeyBuffer,
      iv
    );

    // Decrypt the data
    let decryptedData = decipher.update(encrypted, "base64", "utf8");
    decryptedData += decipher.final("utf8");

    return decryptedData;
  } catch (error) {
    // console.error('Decryption failed:', error);
    throw new Error("Invalid initialization vector or encrypted data");
  }
}
