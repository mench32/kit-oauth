<script lang='ts'>
	import { enhance } from '$app/forms';
	import type { ActionData, PageServerData } from './$types';

	let { form, data }: { form: ActionData; data: PageServerData } = $props();
</script>

<h1>Авторизация</h1>
<form method='post' action='?/signInEmail' use:enhance>
	<label>
		Email
		<input type='email' name='email' required />
	</label>
	<label>
		Password
		<input type='password' name='password' required />
	</label>
	<label>
		Name (for registration)
		<input name='name' />
	</label>
	<div>
		<button>Login</button>
		<button formaction='?/signUpEmail'>Register</button>
	</div>
</form>
<p style='color: red'>{form?.message ?? ''}</p>

<hr />

{#each data.oauthProviders as provider}
	<form method='post' action='?/signInSocial' use:enhance>
		<input type='hidden' name='provider' value={provider} />
		<input type='hidden' name='callbackURL' value='/demo/better-auth' />
		<button>Sign in with {provider[0].toUpperCase() + provider.slice(1)}</button>
	</form>
{/each}
