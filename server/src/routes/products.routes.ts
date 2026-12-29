import { Router } from 'express';
import {
  changeProductStatus,
  createProduct,
  getProduct,
  listProducts,
  removeProduct,
  saveProductImage,
  updateProduct,
} from '../controllers/products.controller.js';
import { requireRole } from '../middleware/auth.js';

export const productsRouter = Router();

productsRouter.use(requireRole('ADMIN', 'MANAGER'));
productsRouter.get('/', listProducts);
productsRouter.get('/:id', getProduct);
productsRouter.post('/', createProduct);
productsRouter.put('/:id', updateProduct);
productsRouter.put('/:id/image', saveProductImage);
productsRouter.patch('/:id/status', changeProductStatus);
productsRouter.delete('/:id', removeProduct);
