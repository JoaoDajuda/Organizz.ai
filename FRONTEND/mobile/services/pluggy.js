// Configuração do widget Pluggy Connect no mobile.

// O sandbox é útil no desenvolvimento/demonstração, mas não deve aparecer em
// produção. Pode ser forçado com EXPO_PUBLIC_PLUGGY_INCLUDE_SANDBOX=true|false.
export const INCLUIR_SANDBOX = process.env.EXPO_PUBLIC_PLUGGY_INCLUDE_SANDBOX
    ? process.env.EXPO_PUBLIC_PLUGGY_INCLUDE_SANDBOX === 'true'
    : __DEV__;

// Permite apontar o widget para outro ambiente, se necessário.
export const PLUGGY_CONNECT_URL =
    process.env.EXPO_PUBLIC_PLUGGY_CONNECT_URL || 'https://connect.pluggy.ai';
