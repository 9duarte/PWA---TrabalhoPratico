import { useEffect } from 'react';
import { matchPath, useLocation } from 'react-router';
import { DEFAULT_DESCRIPTION, pageMeta, SITE_NAME } from '../pageMeta';

const MAX_DESCRIPTION = 155;

/** Numa linha só e cortada numa palavra: os motores de pesquisa mostram cerca de 155 letras. */
function shorten(text: string) {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= MAX_DESCRIPTION) return line;
  return `${line.slice(0, MAX_DESCRIPTION).replace(/\s+\S*$/, '')}…`;
}

function setMeta(title: string, description = DEFAULT_DESCRIPTION) {
  document.title = `${title} | ${SITE_NAME}`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', shorten(description));
}

/** Título e descrição da página atual, pelo endereço. Usa-se uma só vez, no App. */
export function useRouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = Object.keys(pageMeta).find((pattern) => matchPath(pattern, pathname));
    const meta = path ? pageMeta[path]! : { title: 'Página não encontrada' };
    setMeta(meta.title, meta.description);
  }, [pathname]);
}

/** Troca-os pelos do conteúdo (uma peça, uma sala…), assim que a API responde. */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    if (title) setMeta(title, description);
  }, [title, description]);
}
