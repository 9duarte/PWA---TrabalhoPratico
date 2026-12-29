import { useState } from 'react';
import { api } from '../api/http';
import { productCategoryNames, type Product } from '../api/products';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';
import { Select } from './Select';
import { TextArea } from './TextArea';

interface Props {
  /** null para criar um produto novo. */
  product: Product | null;
  onSaved: (product: Product) => void;
  onClose: () => void;
}

export function ProductForm({ product, onSaved, onClose }: Props) {
  // Os dados de quando se abriu: trocar a imagem recarrega o produto, mas não o formulário
  const [initial] = useState(product);
  const { onSubmit, sending, error } = useSubmit(async (data) => {
    const values = { ...data, price: Number(data.price), stock: Number(data.stock) };
    const saved = initial
      ? await api<{ product: Product }>(`/products/${initial.id}`, 'PUT', {
          ...values,
          previousStock: initial.stock,
        })
      : await api<{ product: Product }>('/products', 'POST', values);
    onSaved(saved.product);
  });

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      <h2 className="font-semibold">{initial ? `Editar ${initial.name}` : 'Novo produto'}</h2>
      <Field
        label="Nome"
        name="name"
        defaultValue={initial?.name}
        minLength={2}
        maxLength={150}
        required
      />
      <TextArea
        label="Descrição"
        name="description"
        defaultValue={initial?.description}
        maxLength={5000}
        required
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-medium">
          Categoria
          <Select name="category" options={productCategoryNames} defaultValue={initial?.category} />
        </label>
        <Field
          label="Preço (€)"
          name="price"
          type="number"
          min={0.01}
          max={99999.99}
          step={0.01}
          defaultValue={initial?.price}
          required
        />
        <Field
          label="Stock"
          name="stock"
          type="number"
          min={0}
          max={100000}
          defaultValue={initial?.stock}
          required
        />
      </div>
      <Alert text={error} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button disabled={sending} className="btn btn-primary">
          Guardar
        </button>
      </div>
    </form>
  );
}
