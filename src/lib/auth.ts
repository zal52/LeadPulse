import { SignJWT, jwtVerify } from 'jose';

function getSecret() {
    const secret = process.env.SESSION_SECRET;

    if (!secret) {
        throw new Error('Missing SESSION_SECRET');
    }

    return new TextEncoder().encode(secret);
}

export async function createSession() {
    return new SignJWT({ role: 'manager' })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(getSecret());
}

export async function verifySession(token: string) {
    try {
        const { payload } = await jwtVerify(
            token,
            getSecret(),
            { algorithms: ['HS256'] }
        );

        return payload.role === 'manager';
    } catch {
        return false;
    }
}