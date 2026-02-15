<script lang="ts">
  import { page } from '$app/stores';
  import { user, initAuth } from '$lib/stores/auth.js';
  import Sidebar from '$lib/components/layout/Sidebar.svelte';
  import Header from '$lib/components/layout/Header.svelte';
  import ParticleBackground from '$lib/components/ui/ParticleBackground.svelte';
  import AiFloatingButton from '$lib/components/ui/AiFloatingButton.svelte';
  import AiWizard from '$lib/components/wizard/AiWizard.svelte';
  import '../app.css';

  let { children } = $props();

  initAuth();

  const isLoginPage = $derived($page.url.pathname.startsWith('/login'));
</script>

<svelte:head>
  <title>OsEngine</title>
</svelte:head>

{#if isLoginPage || !$user}
  <ParticleBackground particleCount={40} />
  <div class="relative z-10">
    {@render children()}
  </div>
{:else}
  <ParticleBackground particleCount={30} speed={0.2} />
  <div class="flex h-screen overflow-hidden relative z-10">
    <Sidebar />
    <div class="flex flex-col flex-1 overflow-hidden">
      <Header />
      <main class="flex-1 overflow-auto p-6">
        {@render children()}
      </main>
    </div>
  </div>
  <AiWizard />
  <AiFloatingButton />
{/if}
