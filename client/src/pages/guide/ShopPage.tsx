import { useState } from 'react';
import { Link } from 'react-router';
import { fileUrl } from '../../api/museum';
import { formatPrice, productCategoryNames, type ShopProduct } from '../../api/products';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { Select } from '../../components/Select';
import { useApi } from '../../hooks/useApi';

export default function ShopPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const query = new URLSearchParams({ search });
  if (category) query.set('category', category);
  const { data, error } = useApi<{ products: ShopProduct[] }>(`/guide/products?${query}`);

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>Loja do museu</h1>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          className="field"
          type="search"
          aria-label="Pesquisar"
          placeholder="Pesquisar no nome ou na descrição"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          aria-label="Categoria"
          empty="Todas as categorias"
          options={productCategoryNames}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
      </div>
      <Alert text={error} />
      {!data && !error && <Loading />}
      {data?.products.length === 0 && <p>Sem resultados.</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {data?.products.map((product) => (
          <li key={product.id}>
            <Link to={`/loja/${product.id}`} className="card block h-full space-y-1 p-3">
              {product.image ? (
                <img
                  src={fileUrl(product.image.id)}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full rounded-lg object-cover"
                />
              ) : (
                <span className="block aspect-square rounded-lg bg-stone-200 dark:bg-stone-800" />
              )}
              <span className="block font-medium">{product.name}</span>
              <span className="block text-sm">
                {formatPrice(product.price)}
                {product.stock === 0 && ' · Esgotado'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
