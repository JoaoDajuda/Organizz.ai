import Constants from 'expo-constants';
import { Platform } from 'react-native';

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/**
 * Em desenvolvimento, descobre o IP da máquina a partir do host do bundler
 * do Expo (o mesmo usado pelo Expo Go). Em produção retorna null.
 */
export function obterHostDesenvolvimento() {
    if (!__DEV__) {
        return null;
    }

    const hostUri =
        Constants.expoConfig?.hostUri ||
        Constants.expoGoConfig?.debuggerHost;

    const host = hostUri?.split(':')[0];

    // Aceita apenas IPv4: evita usar domínio de túnel do Expo, que não
    // aponta para os serviços locais.
    if (host && IPV4.test(host)) {
        return host;
    }

    // Emulador Android usa 10.0.2.2 para alcançar o host.
    if (Platform.OS === 'android') {
        return '10.0.2.2';
    }

    return 'localhost';
}
