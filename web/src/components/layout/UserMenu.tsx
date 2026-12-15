'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { ChatAvatar } from '@/components/chat/ChatAvatar';
import { Icon } from '@/components/ui/Icon';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/Menu';
import { LOGIN_PATH } from '@/features/auth/guards';
import { useLogout, useMe } from '@/features/auth/hooks';
import { initials } from '@/lib/format';
import { useChatStore } from '@/stores/chat';

/** Avatar saya di topbar + menu akun (Keluar). */
export function UserMenu() {
  const router = useRouter();
  const { data: me } = useMe();
  const logout = useLogout();

  if (!me) return null;

  return (
    <Menu>
      <MenuTrigger
        aria-label="Menu akun"
        className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChatAvatar initials={initials(me.name)} color="ink" size="sm" title={me.name} src={me.avatar ?? undefined} />
      </MenuTrigger>
      <MenuContent>
        <div className="flex flex-col gap-0.5 px-2.5 py-2">
          <span className="truncate font-semibold">{me.name}</span>
          {me.email && <span className="truncate text-xs text-subtle-foreground">{me.email}</span>}
        </div>
        <MenuSeparator />
        <MenuItem
          className="text-destructive data-[highlighted]:bg-destructive-soft"
          disabled={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              onSettled: () => {
                useChatStore.getState().reset();
                router.replace(LOGIN_PATH);
              },
            })
          }
        >
          <Icon icon={LogOut} size="sm" />
          {logout.isPending ? 'Keluar…' : 'Keluar'}
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
