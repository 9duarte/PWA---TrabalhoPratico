import { useState } from 'react';
import type { Message } from '../../api/chat';
import { api } from '../../api/http';
import type { Page } from '../../api/users';
import { Alert } from '../../components/Alert';
import { ChatThread } from '../../components/ChatThread';
import { Pagination } from '../../components/Pagination';
import { useApi } from '../../hooks/useApi';
import { useChatRefresh } from '../../hooks/useChatRefresh';

interface Conversation {
  id: number;
  updatedAt: string;
  last: Message | null;
}

export default function ConversationsPage() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number | null>(null);
  const list = useApi<Page<Conversation>>(`/conversations?page=${page}`);
  useChatRefresh(list.reload);
  const data = list.data;

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <h1>Conversas</h1>
      <Alert text={list.error} />
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr] lg:items-start">
        <div className="space-y-2">
          {data?.items?.length === 0 && <p>Ainda não há conversas.</p>}
          <ul className="space-y-2">
            {data?.items?.map((conversation) => (
              <li key={conversation.id}>
                <button
                  className={`card w-full cursor-pointer py-3 text-left ${selected === conversation.id ? 'ring-2 ring-amber-700' : ''}`}
                  onClick={() => setSelected(conversation.id)}
                >
                  <span className="flex justify-between gap-2 text-sm font-medium">
                    Visitante {conversation.id}
                    {conversation.last?.sender === 'VISITOR' && <span>Por responder</span>}
                  </span>
                  <span className="block truncate text-sm">{conversation.last?.body}</span>
                </button>
              </li>
            ))}
          </ul>
          {data && data.total > data.pageSize && <Pagination {...data} onChange={setPage} />}
        </div>
        {selected && <Thread key={selected} id={selected} onSent={list.reload} />}
      </div>
    </main>
  );
}

function Thread({ id, onSent }: { id: number; onSent: () => void }) {
  const { data, error, reload } = useApi<{ messages: Message[]; open: boolean }>(
    `/conversations/${id}`,
  );
  useChatRefresh(reload);

  async function send(body: string) {
    await api(`/conversations/${id}/messages`, 'POST', { body });
    reload();
    onSent();
  }

  return (
    <div className="space-y-2">
      <Alert text={error} />
      {data && !data.open && (
        <p className="text-sm">A visita terminou: a conversa está só para consulta.</p>
      )}
      <ChatThread
        messages={data?.messages ?? []}
        mine="STAFF"
        onSend={data?.open ? send : undefined}
      />
    </div>
  );
}
