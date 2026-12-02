import { initializeApp } from 'firebase/app';

// Estes valores identificam o projeto e NÃO são segredos: a segurança vem das regras do Firestore.
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const names: Record<keyof typeof config, string> = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  appId: 'VITE_FIREBASE_APP_ID',
};

const missing = (Object.keys(config) as Array<keyof typeof config>)
  .filter((key) => !config[key])
  .map((key) => names[key]);

// Falhar já, com uma mensagem clara, é melhor do que erros obscuros do SDK mais tarde.
if (missing.length > 0) {
  throw new Error(`Configuração do Firebase incompleta: faltam ${missing.join(', ')}. Vê o ficheiro .env.example.`);
}

export const firebaseApp = initializeApp(config);
