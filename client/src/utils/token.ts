const TOKEN_KEY = 'turnout_token';

export const loadToken = () => localStorage.getItem(TOKEN_KEY);

export function saveToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}
