<script lang="ts">
  import { wizardActive, wizardStep, currentStepIndex, WIZARD_STEPS, WIZARD_STEP_LABELS,
           nextStep, prevStep, closeWizard, STEP_AI_TIPS } from '$lib/stores/wizard.js';
  import { locale } from '$lib/i18n/index.js';
  import ProgressSteps from '$lib/components/ui/ProgressSteps.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import WelcomeStep from './steps/WelcomeStep.svelte';
  import ConnectExchangeStep from './steps/ConnectExchangeStep.svelte';
  import ConfigureKeysStep from './steps/ConfigureKeysStep.svelte';
  import SelectInstrumentStep from './steps/SelectInstrumentStep.svelte';
  import ChooseStrategyStep from './steps/ChooseStrategyStep.svelte';
  import ConfigureBotStep from './steps/ConfigureBotStep.svelte';
  import LaunchStep from './steps/LaunchStep.svelte';

  const stepLabels = $derived(WIZARD_STEPS.map(s => WIZARD_STEP_LABELS[s]));
  const aiTip = $derived(STEP_AI_TIPS[$wizardStep]?.[$locale === 'ru' ? 'ru' : 'en'] || '');
</script>

{#if $wizardActive}
  <div class="fixed inset-0 z-[100] flex flex-col">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-black/75 backdrop-blur-md"></div>

    <!-- Content -->
    <div class="relative z-10 flex flex-col h-full max-w-5xl mx-auto w-full p-6 fade-in">
      <!-- Progress -->
      <div class="mb-6">
        <ProgressSteps steps={stepLabels} current={$currentStepIndex} />
      </div>

      <!-- Step Content -->
      <div class="flex-1 flex items-center justify-center py-4 overflow-auto">
        <div class="w-full max-w-3xl">
          {#if $wizardStep === 'welcome'}
            <WelcomeStep />
          {:else if $wizardStep === 'connect-exchange'}
            <ConnectExchangeStep />
          {:else if $wizardStep === 'configure-keys'}
            <ConfigureKeysStep />
          {:else if $wizardStep === 'select-instrument'}
            <SelectInstrumentStep />
          {:else if $wizardStep === 'choose-strategy'}
            <ChooseStrategyStep />
          {:else if $wizardStep === 'configure-bot'}
            <ConfigureBotStep />
          {:else if $wizardStep === 'launch'}
            <LaunchStep />
          {/if}
        </div>
      </div>

      <!-- AI Tip -->
      {#if aiTip}
        <div class="mb-4">
          <GlassCard variant="neon-purple" padding="p-3">
            <div class="flex items-start gap-3">
              <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style="background: var(--gradient-purple); box-shadow: 0 0 10px var(--neon-purple);">
                <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2a4 4 0 014 4v1h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2V6a4 4 0 014-4z"/>
                  <circle cx="9" cy="14" r="1.5" fill="currentColor"/>
                  <circle cx="15" cy="14" r="1.5" fill="currentColor"/>
                </svg>
              </div>
              <p class="text-sm" style="color: var(--text-secondary);">{aiTip}</p>
            </div>
          </GlassCard>
        </div>
      {/if}

      <!-- Footer -->
      <div class="flex justify-between items-center">
        <NeonButton variant="ghost" onclick={closeWizard}>
          {$locale === 'ru' ? 'Пропустить' : 'Skip'}
        </NeonButton>
        <div class="flex gap-3">
          {#if $currentStepIndex > 0}
            <NeonButton variant="ghost" onclick={prevStep}>
              {$locale === 'ru' ? 'Назад' : 'Back'}
            </NeonButton>
          {/if}
          <NeonButton variant="primary" onclick={nextStep}>
            {$currentStepIndex === WIZARD_STEPS.length - 1
              ? ($locale === 'ru' ? 'Запустить!' : 'Launch!')
              : ($locale === 'ru' ? 'Далее' : 'Continue')}
          </NeonButton>
        </div>
      </div>
    </div>
  </div>
{/if}
