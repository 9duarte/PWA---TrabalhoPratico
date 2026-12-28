import type { Message } from '../../api/chat';
import { api } from '../../api/http';
import { Alert } from '../../components/Alert';
import { ChatThread } from '../../components/ChatThread';
import { useApi } from '../../hooks/useApi';
import { useChatRefresh } from '../../hooks/useChatRefresh';

export default function ChatPage() {
  const { data, error, reload } = useApi<{ messages: Message[] }>('/chat');
  useChatRefresh(reload);

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>Falar com o museu</h1>
      <Alert text={error} />
      <ChatThread
        messages={data?.messages ?? []}
        mine="VISITOR"
        onSend={async (body) => {
          await api('/chat/messages', 'POST', { body });
          reload();
        }}
      />
    </main>
  );
}
