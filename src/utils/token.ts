import { SignJWT, jwtVerify } from "jose";

/** Récupérer la clé secrète */
const getJwtSecret = (): Uint8Array => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET est absente des variables d'environnement");
  }

  return new TextEncoder().encode(secret);
};

/** Créer et signer un JWT  */
export const generateToken = async (userId: string): Promise<string> => {
  // Recuperation de la clé secrete
  const secret = getJwtSecret();

  // Recuperation et signature su JWT
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);
};

/**
 *  Vérifie la signature et la validité du JWT
 */
export const verifyToken = async (token: string) => {
  // Récupère la clé sécrète
  const secret = getJwtSecret();

  try {
    // vérifie la clé secrète
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    if (typeof payload.userId !== "string") {
      return null;
    }

    return {
      userId: payload.userId,
    };
  } catch {
    return null;
  }
};
