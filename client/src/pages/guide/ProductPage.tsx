import { Link, useParams } from 'react-router';
import { fileUrl } from '../../api/museum';
import { formatPrice, productCategoryNames, type ShopProduct } from '../../api/products';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { useApi } from '../../hooks/useApi';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useCart } from '../../hooks/useCart';

export default function ProductPage() {
  const { id } = useParams();
  const { data, error } = useApi<{ product: ShopProduct }>(
    `/guide/products/${encodeURIComponent(id!)}`,
  );
  const cart = useCart();
  const product = data?.product;
  usePageMeta(product?.name, product?.description);
  const inCart = cart.items.find((item) => item.id === product?.id)?.quantity ?? 0;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Link to="/loja" className="link text-sm">
        ← Loja do museu
      </Link>
      <Alert text={error} />
      {!data && !error && <Loading />}
      {product && (
        <>
          {product.image && (
            <figure>
              <img
                src={fileUrl(product.image.id)}
                alt={product.name}
                className="max-h-96 w-full rounded-2xl object-contain"
              />
              {product.image.credit && (
                <figcaption className="mt-1 text-sm">{product.image.credit}</figcaption>
              )}
            </figure>
          )}
          <h1>{product.name}</h1>
          <p className="text-sm">{productCategoryNames[product.category]}</p>
          <p className="text-xl font-semibold">{formatPrice(product.price)}</p>
          <p className="whitespace-pre-line">{product.description}</p>

          {product.stock === 0 ? (
            <p className="font-medium">Esgotado</p>
          ) : (
            <button
              type="button"
              className="btn btn-primary w-full"
              disabled={inCart >= product.stock}
              onClick={() => cart.setQuantity(product.id, inCart + 1)}
            >
              Adicionar ao carrinho
            </button>
          )}
          {inCart > 0 && (
            <p role="status">
              {inCart} no carrinho.
              {product.stock > 0 && inCart >= product.stock && ' Não há mais em stock.'}{' '}
              <Link to="/carrinho" className="link">
                Ver carrinho
              </Link>
            </p>
          )}
        </>
      )}
    </main>
  );
}
