import { useState } from 'react';
import { contentStatusNames } from '../../api/content';
import { fileUrl } from '../../api/museum';
import { formatPrice, productCategoryNames, type Product } from '../../api/products';
import { Alert } from '../../components/Alert';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, type Column, type Filter } from '../../components/DataTable';
import { ProductEditor } from '../../components/ProductEditor';
import { ProductForm } from '../../components/ProductForm';
import { RowActions } from '../../components/RowActions';
import { useContentActions } from '../../hooks/useContentActions';
import { useList } from '../../hooks/useList';

const filters: Filter[] = [
  {
    name: 'category',
    label: 'Categoria',
    empty: 'Todas as categorias',
    options: productCategoryNames,
  },
  { name: 'status', label: 'Estado', empty: 'Todos menos arquivados', options: contentStatusNames },
];

export default function ProductsPage() {
  const list = useList<Product>('/products', 'name');
  const actions = useContentActions('/products', list.reload);
  // null: formulário fechado; 'new': produto novo; número: id do produto a editar
  const [editing, setEditing] = useState<number | 'new' | null>(null);

  const columns: Column<Product>[] = [
    {
      title: 'Imagem',
      render: ({ image }) =>
        image ? (
          <img src={fileUrl(image.id)} alt="" className="size-12 rounded-lg object-cover" />
        ) : (
          '—'
        ),
    },
    { title: 'Nome', sort: 'name', render: (product) => product.name },
    { title: 'Categoria', render: (product) => productCategoryNames[product.category] },
    {
      title: 'Preço',
      sort: 'price',
      render: (product) => <span className="whitespace-nowrap">{formatPrice(product.price)}</span>,
    },
    { title: 'Stock', sort: 'stock', render: (product) => product.stock || 'Esgotado' },
    { title: 'Estado', sort: 'status', render: (product) => contentStatusNames[product.status] },
    {
      title: 'Ações',
      render: (product) => (
        <RowActions
          name={product.name}
          status={product.status}
          onEdit={() => setEditing(product.id)}
          onPublish={() => void actions.publish(product.id)}
          onUnpublish={() =>
            actions.askUnpublish(
              product.id,
              `Despublicar "${product.name}"?`,
              'O produto deixa de aparecer na loja. As encomendas já feitas mantêm-se.',
            )
          }
          onRecover={() => void actions.recover(product.id)}
          onRemove={() =>
            actions.askRemove(
              product.id,
              `Apagar "${product.name}"?`,
              'Se já foi encomendado, fica arquivado e as encomendas mantêm-se. Senão, não pode ser desfeito.',
            )
          }
        />
      ),
    },
  ];

  const close = () => setEditing(null);

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1>Produtos</h1>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          Novo produto
        </button>
      </div>

      {editing === 'new' && (
        <ProductForm
          product={null}
          onClose={close}
          onSaved={(product) => {
            // Fica aberto, porque a imagem só se pode juntar a um produto que já exista
            setEditing(product.id);
            actions.showNotice('Produto criado em rascunho. Já pode juntar a imagem');
            list.reload();
          }}
        />
      )}
      {typeof editing === 'number' && (
        <ProductEditor
          // Recria o formulário ao mudar de produto
          key={editing}
          id={editing}
          onClose={close}
          onImageSaved={list.reload}
          onSaved={() => {
            close();
            actions.showNotice('Produto guardado');
            list.reload();
          }}
        />
      )}

      <Alert text={actions.error} />
      <Alert kind="success" text={actions.notice} />
      <DataTable
        list={list}
        columns={columns}
        filters={filters}
        searchPlaceholder="Nome ou descrição"
      />
      {actions.question && <ConfirmDialog {...actions.question} onClose={actions.closeQuestion} />}
    </main>
  );
}
