import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { env } from '$env/dynamic/private';
import { getRequestEvent } from '$app/server';
import { getDb } from '$lib/server/db';

const requiredEnv = (key: keyof typeof env): string => {
	const value = env[key];
	if (!value) throw new Error(`Missing required environment variable: ${key}`);
	return value;
};

const authConfig = {
	baseURL: env.ORIGIN,
	secret: env.BETTER_AUTH_SECRET,
	emailAndPassword: { enabled: true },
	socialProviders: {
		google: {
			clientId: requiredEnv('GOOGLE_CLIENT_ID'),
			clientSecret: requiredEnv('GOOGLE_CLIENT_SECRET')
		},
		apple: {
			clientId: requiredEnv('APPLE_CLIENT_ID'),
			clientSecret: requiredEnv('APPLE_CLIENT_SECRET')
		},
		facebook: {
			clientId: requiredEnv('FACEBOOK_CLIENT_ID'),
			clientSecret: requiredEnv('FACEBOOK_CLIENT_SECRET')
		}
	},
	session: {
		expiresIn: 60 * 60 * 24 * 7,
		updateAge: 60 * 60 * 24
	},
	plugins: [
		sveltekitCookies(getRequestEvent)
	]
} satisfies Omit<Parameters<typeof betterAuth>[0], 'database'>;

export const createAuth = (d1: D1Database) => betterAuth({
	...authConfig,
	database: drizzleAdapter(getDb(d1), { provider: 'sqlite' })
});

/**
 * DO NOT USE!
 *
 * This instance is used by the `better-auth` CLI for schema generation ONLY.
 * To access `auth` at runtime, use `event.locals.auth`.
 */
export const auth = createAuth(null!);
