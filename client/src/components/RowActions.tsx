import type { ContentStatus } from '../api/content';
import { useAuth } from '../hooks/useAuth';

interface Props {
  /** Nome do conteúdo, para os leitores de ecrã distinguirem os botões de cada linha. */
  name: string;
  status: ContentStatus;
  onEdit: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onRemove: () => void;
  /** Só para conteúdos que podem ficar arquivados. */
  onRecover?: () => void;
}

/** Botões de uma linha, conforme o perfil. A API volta sempre a verificar as permissões. */
export function RowActions({
  name,
  status,
  onEdit,
  onPublish,
  onUnpublish,
  onRemove,
  onRecover,
}: Props) {
  const { user } = useAuth();
  const isStaff = user?.role === 'STAFF';

  const button = (text: string, onClick: () => void) => (
    <button
      type="button"
      className="link cursor-pointer"
      aria-label={`${text} ${name}`}
      onClick={onClick}
    >
      {text}
    </button>
  );

  // Um arquivado só se pode recuperar
  if (status === 'ARCHIVED') {
    return !isStaff && onRecover ? button('Recuperar', onRecover) : null;
  }

  return (
    <div className="flex gap-3 whitespace-nowrap">
      {/* O Utilizador só altera rascunhos */}
      {(!isStaff || status === 'DRAFT') && button('Editar', onEdit)}
      {!isStaff && status === 'DRAFT' && button('Publicar', onPublish)}
      {!isStaff && status === 'PUBLISHED' && button('Despublicar', onUnpublish)}
      {!isStaff && button('Apagar', onRemove)}
    </div>
  );
}
