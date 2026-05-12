import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { APIError } from 'better-auth/api';

const oauthProviders = ['google', 'apple', 'facebook'] as const;
type OAuthProvider = (typeof oauthProviders)[number];

const isOAuthProvider = (value: string): value is OAuthProvider =>
	oauthProviders.includes(value as OAuthProvider);

export const load: PageServerLoad = (event) => {
	if (event.locals.user) {
		return redirect(302, '/demo/better-auth');
	}

	return { oauthProviders };
};

export const actions: Actions = {
	signInEmail: async (event) => {
		const { auth } = event.locals;
		const formData = await event.request.formData();
		const email = formData.get('email')?.toString() ?? '';
		const password = formData.get('password')?.toString() ?? '';

		try {
			await auth.api.signInEmail({
				body: { email, password, callbackURL: '/demo/better-auth' }
			});
		} catch (error) {
			if (error instanceof APIError) return fail(400, { message: error.message || 'Signin failed' });
			return fail(500, { message: 'Unexpected error' });
		}

		return redirect(302, '/demo/better-auth');
	},
	signUpEmail: async (event) => {
		const { auth } = event.locals;
		const formData = await event.request.formData();
		const email = formData.get('email')?.toString() ?? '';
		const password = formData.get('password')?.toString() ?? '';
		const name = formData.get('name')?.toString() ?? '';

		try {
			await auth.api.signUpEmail({
				body: { email, password, name, callbackURL: '/demo/better-auth' }
			});
		} catch (error) {
			if (error instanceof APIError) return fail(400, { message: error.message || 'Registration failed' });
			return fail(500, { message: 'Unexpected error' });
		}

		return redirect(302, '/demo/better-auth');
	},
	signInSocial: async (event) => {
		const { auth } = event.locals;
		const formData = await event.request.formData();
		const providerValue = formData.get('provider')?.toString() ?? '';
		const callbackURL = formData.get('callbackURL')?.toString() ?? '/demo/better-auth';

		if (!isOAuthProvider(providerValue)) {
			return fail(400, { message: 'Unsupported OAuth provider' });
		}

		const result = await auth.api.signInSocial({
			body: { provider: providerValue, callbackURL }
		});

		if (result.url) return redirect(302, result.url);
		return fail(400, { message: 'Social sign-in failed' });
	}
};
