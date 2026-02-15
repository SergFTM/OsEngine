import { redirect } from '@sveltejs/kit';

export const ssr = false;

export const load = ({ url }: { url: URL }) => {
  if (typeof localStorage === 'undefined') return {};

  const token = localStorage.getItem('token');
  const isLoginPage = url.pathname === '/login';

  if (!token && !isLoginPage) {
    throw redirect(302, '/login');
  }

  if (token && isLoginPage) {
    throw redirect(302, '/dashboard');
  }

  return {};
};
