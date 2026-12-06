import type { Module } from '@/core/types/module';
import PublicProfilePage from './PublicProfilePage';

const publicProfileModule: Module = {
  id: 'public-profile',
  routes: [
    { path: '/p/:publicId', element: <PublicProfilePage /> },
  ],
};

export default publicProfileModule;
