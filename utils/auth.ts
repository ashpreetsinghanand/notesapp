import * as Crypto from 'expo-crypto';

export const hashPassword = async (password: string): Promise<string> => {
  try {
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password
    );
    return hash;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw error;
  }
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  try {
    const inputHash = await hashPassword(password);
    return inputHash === hash;
  } catch (error) {
    console.error('Error verifying password:', error);
    return false;
  }
};