import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

async function salvar(chave, valor) {
    if (Platform.OS === 'web') {
        sessionStorage.setItem(chave, valor);
    } else {
        await SecureStore.setItemAsync(chave, valor);
    }
}

async function buscar(chave) {
    if (Platform.OS === 'web') {
        return sessionStorage.getItem(chave);
    }
    return await SecureStore.getItemAsync(chave);
}

async function remover(chave) {
    if (Platform.OS === 'web') {
        sessionStorage.removeItem(chave);
    } else {
        await SecureStore.deleteItemAsync(chave);
    }
}

export async function salvarTokens(accessToken, refreshToken) {
    await salvar('access_token', accessToken);
    await salvar('refresh_token', refreshToken);
}

export async function obterAccessToken() {
    return await buscar('access_token');
}

export async function obterRefreshToken() {
    return await buscar('refresh_token');
}

export async function limparTokens() {
    await remover('access_token');
    await remover('refresh_token');
}