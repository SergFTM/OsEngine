<script lang="ts">
  import { login, register } from '$lib/stores/auth.js';
  import { t } from '$lib/i18n/index.js';
  import { goto } from '$app/navigation';

  let isLogin = $state(true);
  let email = $state('');
  let password = $state('');
  let name = $state('');
  let error = $state('');
  let loading = $state(false);

  async function handleSubmit() {
    error = '';
    loading = true;
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
      goto('/dashboard');
    } catch (e: any) {
      error = e.message || 'Error';
    } finally {
      loading = false;
    }
  }
</script>

<div class="min-h-screen flex items-center justify-center" style="background-color: var(--bg-primary);">
  <div class="w-full max-w-md p-8 rounded-xl" style="background-color: var(--bg-secondary); border: 1px solid var(--border);">
    <!-- Logo -->
    <div class="text-center mb-8">
      <h1 class="text-2xl font-bold" style="color: var(--text-primary);">OsEngine</h1>
      <p class="text-sm mt-1" style="color: var(--text-secondary);">
        {isLogin ? $t('auth.loginTitle') : $t('auth.registerTitle')}
      </p>
    </div>

    <!-- Form -->
    <form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }} class="space-y-4">
      {#if !isLogin}
        <div>
          <label for="name" class="block text-xs font-medium mb-1.5" style="color: var(--text-secondary);">
            {$t('auth.name')}
          </label>
          <input id="name" type="text" bind:value={name}
            class="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-colors"
            style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
            placeholder={$t('auth.namePlaceholder')} />
        </div>
      {/if}

      <div>
        <label for="email" class="block text-xs font-medium mb-1.5" style="color: var(--text-secondary);">
          {$t('auth.email')}
        </label>
        <input id="email" type="email" bind:value={email} required
          class="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-colors"
          style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
          placeholder={$t('auth.emailPlaceholder')} />
      </div>

      <div>
        <label for="password" class="block text-xs font-medium mb-1.5" style="color: var(--text-secondary);">
          {$t('auth.password')}
        </label>
        <input id="password" type="password" bind:value={password} required minlength="6"
          class="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-colors"
          style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
          placeholder={$t('auth.passwordPlaceholder')} />
      </div>

      {#if error}
        <div class="text-sm px-3 py-2 rounded-lg" style="background: rgba(255,77,106,0.1); color: var(--accent-red);">
          {error}
        </div>
      {/if}

      <button type="submit" disabled={loading}
        class="w-full py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
        style="background: var(--accent-blue); color: white;">
        {loading ? '...' : (isLogin ? $t('auth.login') : $t('auth.register'))}
      </button>
    </form>

    <!-- Toggle -->
    <div class="text-center mt-6">
      <button onclick={() => { isLogin = !isLogin; error = ''; }}
        class="text-sm transition-colors hover:underline"
        style="color: var(--accent-blue);">
        {isLogin ? $t('auth.noAccount') : $t('auth.hasAccount')}
      </button>
    </div>
  </div>
</div>
