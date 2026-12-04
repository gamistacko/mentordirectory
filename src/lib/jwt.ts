import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "md_session";

export type SessionPayload = {
  sub: string;
  role: string;
};

function secret() {
  return new TextEncoder().encode(
    process.env.AUTH_SECRET || "mentor-directory-development-secret-change-in-production",
  );
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    return { sub: payload.sub, role: String(payload.role || "USER") };
  } catch {
    return null;
  }
}
