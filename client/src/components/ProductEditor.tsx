import type { Product } from '../api/products';
import { useApi } from '../hooks/useApi';
import { Alert } from './Alert';
import { ImageForm } from './ImageForm';
import { Loading } from './Loading';
import { ProductForm } from './ProductForm';

interface Props {
  id: number;
  onSaved: () => void;
  onImageSaved: () => void;
  onClose: () => void;
}

/** Edita um produto que já existe: dados e imagem. Vai buscá-lo à API para o stock ser o atual. */
export function ProductEditor({ id, onSaved, onImageSaved, onClose }: Props) {
  const { data, error, reload } = useApi<{ product: Product }>(`/products/${id}`);
  if (!data) return error ? <Alert text={error} /> : <Loading />;

  return (
    <>
      <ProductForm product={data.product} onSaved={onSaved} onClose={onClose} />
      <ImageForm
        title="Imagem do produto"
        path={`/products/${id}/image`}
        image={data.product.image}
        onSaved={() => {
          reload();
          onImageSaved();
        }}
      />
    </>
  );
}
