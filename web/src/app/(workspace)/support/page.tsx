import type { Metadata } from 'next';
import { ChatWorkspace } from '@/components/chat/ChatWorkspace';

export const metadata: Metadata = { title: 'Support — Live Chat' };

export default function SupportPage() {
  return <ChatWorkspace mode="support" />;
}
