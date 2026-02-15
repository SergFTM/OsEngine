import { writable, derived, get } from 'svelte/store';

export type WizardStep =
  | 'welcome'
  | 'connect-exchange'
  | 'configure-keys'
  | 'select-instrument'
  | 'choose-strategy'
  | 'configure-bot'
  | 'launch'
  | 'complete';

export const WIZARD_STEPS: WizardStep[] = [
  'welcome', 'connect-exchange', 'configure-keys',
  'select-instrument', 'choose-strategy', 'configure-bot', 'launch',
];

export const WIZARD_STEP_LABELS: Record<WizardStep, string> = {
  'welcome': 'Welcome',
  'connect-exchange': 'Exchange',
  'configure-keys': 'API Keys',
  'select-instrument': 'Instrument',
  'choose-strategy': 'Strategy',
  'configure-bot': 'Configure',
  'launch': 'Launch',
  'complete': 'Done',
};

export const wizardActive = writable(false);
export const wizardStep = writable<WizardStep>('welcome');

export const wizardData = writable<{
  selectedExchangeType: string | null;
  selectedExchangeName: string | null;
  serverId: number | null;
  apiKey: string;
  secretKey: string;
  selectedSecurity: string | null;
  selectedStrategy: string | null;
  botName: string;
  isConnected: boolean;
}>({
  selectedExchangeType: null,
  selectedExchangeName: null,
  serverId: null,
  apiKey: '',
  secretKey: '',
  selectedSecurity: null,
  selectedStrategy: null,
  botName: '',
  isConnected: false,
});

export const currentStepIndex = derived(wizardStep, ($step) =>
  WIZARD_STEPS.indexOf($step)
);

export function startWizard() {
  wizardActive.set(true);
  wizardStep.set('welcome');
}

export function closeWizard() {
  wizardActive.set(false);
}

export function nextStep() {
  const current = get(wizardStep);
  const idx = WIZARD_STEPS.indexOf(current);
  if (idx < WIZARD_STEPS.length - 1) {
    wizardStep.set(WIZARD_STEPS[idx + 1]);
  } else {
    markWizardComplete();
  }
}

export function prevStep() {
  const current = get(wizardStep);
  const idx = WIZARD_STEPS.indexOf(current);
  if (idx > 0) {
    wizardStep.set(WIZARD_STEPS[idx - 1]);
  }
}

export function goToStep(step: WizardStep) {
  wizardStep.set(step);
}

export function shouldShowWizard(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return !localStorage.getItem('wizard_completed');
}

export function markWizardComplete() {
  localStorage.setItem('wizard_completed', 'true');
  wizardActive.set(false);
  wizardStep.set('welcome');
}

export function resetWizard() {
  wizardData.set({
    selectedExchangeType: null,
    selectedExchangeName: null,
    serverId: null,
    apiKey: '',
    secretKey: '',
    selectedSecurity: null,
    selectedStrategy: null,
    botName: '',
    isConnected: false,
  });
  wizardStep.set('welcome');
}

// AI contextual tips for each step
export const STEP_AI_TIPS: Record<WizardStep, { en: string; ru: string }> = {
  'welcome': {
    en: 'Welcome! I will guide you through setting up your first trading bot. It only takes a few minutes.',
    ru: 'Добро пожаловать! Я проведу вас через настройку вашего первого торгового бота. Это займёт несколько минут.',
  },
  'connect-exchange': {
    en: 'Choose the exchange you want to trade on. Each exchange has different instruments and features.',
    ru: 'Выберите биржу для торговли. Каждая биржа имеет разные инструменты и функции.',
  },
  'configure-keys': {
    en: 'Create API keys in your exchange account settings. Use read-only + trade permissions, never withdrawal.',
    ru: 'Создайте API ключи в настройках вашего аккаунта на бирже. Используйте права только на чтение + торговлю, никогда на вывод.',
  },
  'select-instrument': {
    en: 'Pick a trading pair. Start with liquid instruments like BTC/USDT for the best experience.',
    ru: 'Выберите торговую пару. Начните с ликвидных инструментов типа BTC/USDT для лучшего результата.',
  },
  'choose-strategy': {
    en: 'Select a trading strategy. Each strategy has different risk profiles and market conditions it works best in.',
    ru: 'Выберите торговую стратегию. Каждая стратегия имеет разный профиль риска и условия рынка, в которых она лучше работает.',
  },
  'configure-bot': {
    en: 'Give your bot a memorable name. You can adjust parameters later in the bot settings.',
    ru: 'Дайте боту запоминающееся имя. Вы сможете настроить параметры позже в настройках бота.',
  },
  'launch': {
    en: 'Everything is set up! Review your configuration and launch your first trading bot.',
    ru: 'Всё готово! Проверьте конфигурацию и запустите вашего первого торгового бота.',
  },
  'complete': {
    en: 'Congratulations! Your bot is running. Monitor it on the Dashboard.',
    ru: 'Поздравляем! Ваш бот запущен. Следите за ним на панели управления.',
  },
};
