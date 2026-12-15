import { RootRedirect } from '@/features/auth/guards';

/* "/" tidak punya tampilan sendiri: sudah login → /chat, belum → /login. */
export default function Home() {
  return <RootRedirect />;
}
