/** Tópicos PubSub partilhados entre a ligação em tempo real, os toasts e as páginas. */
export const TOAST = 'toast';
export const CHAT = 'chat';

export interface ToastData {
  text: string;
  /** Página aberta ao clicar no aviso. */
  to?: string;
}
