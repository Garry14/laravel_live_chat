'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/Label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { TextField } from '@/components/ui/TextField';
import { Textarea } from '@/components/ui/Textarea';
import { useCreateRoom } from '@/features/rooms/queries';
import { useUserSearch } from '@/features/users/queries';
import { ApiError } from '@/lib/api/client';
import { avatarColor } from '@/lib/avatar';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ApiRoom, ApiUser, RoomType } from '@/types/api';
import { ChatAvatar } from './ChatAvatar';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meId: string;
  /** Tab yang tersedia. Di halaman Support hanya ['support']. */
  types?: RoomType[];
  onCreated: (room: ApiRoom) => void;
};

const TYPE_LABEL: Record<RoomType, string> = { direct: 'Personal', group: 'Grup', support: 'Support' };

/* ---------- Daftar user yang bisa dipilih ---------- */

function UserPicker({
  meId,
  selected,
  onToggle,
  multiple,
  disabled,
}: {
  meId: string;
  selected: ApiUser[];
  onToggle: (user: ApiUser) => void;
  multiple: boolean;
  disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const { data, isPending, isError } = useUserSearch(search);
  const users = (data ?? []).filter((u) => u.id !== meId);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="user-search" className="sr-only">
        Cari user
      </label>
      <Input id="user-search" variant="search" placeholder="Cari nama atau email" value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul className="flex max-h-64 flex-col gap-0.5 overflow-auto" aria-label="Daftar user">
        {isPending && <li className="p-3 text-subtle-foreground">Memuat…</li>}
        {isError && <li className="p-3 text-destructive">Gagal memuat user.</li>}
        {!isPending && !isError && users.length === 0 && <li className="p-3 text-subtle-foreground">User tidak ditemukan.</li>}
        {users.map((u) => {
          const isSelected = selected.some((s) => s.id === u.id);
          return (
            <li key={u.id}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={multiple ? isSelected : undefined}
                onClick={() => onToggle(u)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-[10px] p-2 text-left transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50',
                  isSelected ? 'bg-accent' : 'hover:bg-muted',
                )}
              >
                <ChatAvatar size="sm" initials={initials(u.name)} color={avatarColor(u.id)} src={u.avatar ?? undefined} />
                <span className="min-w-0 flex-1 truncate font-medium">{u.name}</span>
                {multiple && isSelected && <Icon icon={Check} className="text-primary" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- Form per tipe ---------- */

const groupSchema = z.object({ name: z.string().trim().min(1, 'Nama grup wajib diisi.').max(150) });
const supportSchema = z.object({
  name: z.string().trim().min(3, 'Judul minimal 3 karakter.').max(150),
  description: z.string().trim().max(1000).optional(),
});

function errorMessage(err: unknown) {
  if (err instanceof ApiError) {
    const first = Object.values(err.fieldErrors)[0]?.[0];
    return first ?? err.message;
  }
  return err instanceof Error ? err.message : 'Gagal membuat room.';
}

export function NewRoomDialog({ open, onOpenChange, meId, types = ['direct', 'group', 'support'], onCreated }: Props) {
  const [tab, setTab] = useState<RoomType>(types[0]);
  const [members, setMembers] = useState<ApiUser[]>([]);
  const [error, setError] = useState<string>();
  const create = useCreateRoom();

  const groupForm = useForm<z.infer<typeof groupSchema>>({ resolver: zodResolver(groupSchema), defaultValues: { name: '' } });
  const supportForm = useForm<z.infer<typeof supportSchema>>({
    resolver: zodResolver(supportSchema),
    defaultValues: { name: '', description: '' },
  });

  function reset() {
    setMembers([]);
    setError(undefined);
    groupForm.reset();
    supportForm.reset();
    setTab(types[0]);
  }

  async function run(input: Parameters<typeof create.mutateAsync>[0]) {
    setError(undefined);
    try {
      const room = await create.mutateAsync(input);
      onCreated(room);
      onOpenChange(false);
      reset();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const createGroup = groupForm.handleSubmit((v) => {
    if (members.length === 0) {
      setError('Pilih minimal 1 anggota.');
      return;
    }
    return run({ type: 'group', name: v.name, participant_ids: members.map((m) => m.id) });
  });

  const createSupport = supportForm.handleSubmit((v) =>
    run({ type: 'support', name: v.name, description: v.description || undefined }),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) reset();
      }}
      title={types.length === 1 && types[0] === 'support' ? 'Buat tiket support' : 'Buat room baru'}
      description={
        tab === 'direct'
          ? 'Pilih orang untuk chat personal.'
          : tab === 'group'
            ? 'Beri nama grup lalu pilih anggotanya.'
            : 'Ceritakan kendala Anda. Agen kami akan bergabung ke room ini.'
      }
    >
      <Tabs value={tab} onValueChange={(v) => { setTab(v as RoomType); setError(undefined); }} className="gap-4">
        {types.length > 1 && (
          <TabsList className="w-full">
            {types.map((t) => (
              <TabsTrigger key={t} value={t}>
                {TYPE_LABEL[t]}
              </TabsTrigger>
            ))}
          </TabsList>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-destructive-soft px-3 py-2 text-[13px] text-destructive">
            {error}
          </p>
        )}

        {types.includes('direct') && (
          <TabsContent value="direct">
            <UserPicker
              meId={meId}
              multiple={false}
              selected={[]}
              disabled={create.isPending}
              onToggle={(u) => run({ type: 'direct', participant_ids: [u.id] })}
            />
          </TabsContent>
        )}

        {types.includes('group') && (
          <TabsContent value="group">
            <form noValidate onSubmit={createGroup} className="flex flex-col gap-4">
              <TextField id="group-name" label="Nama grup" placeholder="Mis. Tim Produk" error={groupForm.formState.errors.name?.message} {...groupForm.register('name')} />
              <div className="flex flex-col gap-1.5">
                <Label>Anggota {members.length > 0 && <span className="font-normal text-subtle-foreground">({members.length} dipilih)</span>}</Label>
                <UserPicker
                  meId={meId}
                  multiple
                  selected={members}
                  onToggle={(u) =>
                    setMembers((cur) => (cur.some((m) => m.id === u.id) ? cur.filter((m) => m.id !== u.id) : [...cur, u]))
                  }
                />
              </div>
              <Button type="submit" className="self-end" disabled={create.isPending}>
                {create.isPending ? 'Membuat…' : 'Buat grup'}
              </Button>
            </form>
          </TabsContent>
        )}

        {types.includes('support') && (
          <TabsContent value="support">
            <form noValidate onSubmit={createSupport} className="flex flex-col gap-4">
              <TextField
                id="support-name"
                label="Judul"
                placeholder="Mis. Masalah pembayaran"
                error={supportForm.formState.errors.name?.message}
                {...supportForm.register('name')}
              />
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="support-description">
                  Detail <span className="font-normal text-subtle-foreground">(opsional)</span>
                </Label>
                <Textarea id="support-description" minRows={3} maxRows={8} maxLength={1000} placeholder="Jelaskan kendala Anda" {...supportForm.register('description')} />
              </div>
              <Button type="submit" className="self-end" disabled={create.isPending}>
                {create.isPending ? 'Membuat…' : 'Buat tiket'}
              </Button>
            </form>
          </TabsContent>
        )}
      </Tabs>
    </Dialog>
  );
}
