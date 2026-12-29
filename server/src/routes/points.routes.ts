import { Router } from 'express';
import {
  changePointStatus,
  createPoint,
  getPoint,
  listPointRooms,
  listPoints,
  removePoint,
  updatePoint,
} from '../controllers/points.controller.js';
import { getLayout, saveLayout } from '../controllers/layouts.controller.js';
import {
  addDocument,
  addGalleryImage,
  addVideo,
  getMedia,
  removeAttachment,
  removeVideo,
  setImage,
} from '../controllers/pointMedia.controller.js';
import { requireRole } from '../middleware/auth.js';

export const pointsRouter = Router();

pointsRouter.use(requireRole('ADMIN', 'MANAGER', 'STAFF'));
pointsRouter.get('/', listPoints);
pointsRouter.get('/rooms', listPointRooms);
pointsRouter.get('/:id', getPoint);
pointsRouter.post('/', createPoint);
pointsRouter.put('/:id', updatePoint);
pointsRouter.patch('/:id/status', requireRole('ADMIN', 'MANAGER'), changePointStatus);
pointsRouter.delete('/:id', requireRole('ADMIN', 'MANAGER'), removePoint);

pointsRouter.get('/:id/layout', getLayout);
pointsRouter.put('/:id/layout', saveLayout);

pointsRouter.get('/:id/media', getMedia);
pointsRouter.put('/:id/image', setImage);
pointsRouter.post('/:id/gallery', addGalleryImage);
pointsRouter.post('/:id/documents', addDocument);
pointsRouter.delete('/:id/files/:fileId', removeAttachment);
pointsRouter.post('/:id/videos', addVideo);
pointsRouter.delete('/:id/videos/:videoId', removeVideo);
