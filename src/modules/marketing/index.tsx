import type { Module } from '@/core/types/module';
import LandingPage from './pages/LandingPage';
import HowToUsePage from './pages/HowToUsePage';
import ConnectPage from './pages/ConnectPage';
import ShareQrDocsPage from './pages/ShareQrDocsPage';
import IntegrationsPage from './pages/IntegrationsPage';
import JobsPage from './pages/JobsPage';
import PricingPage from './pages/PricingPage';
import AboutPage from './pages/AboutPage';
import CheckoutPage from '@/modules/payments/CheckoutPage';

const marketingModule: Module = {
  id: 'marketing',
  routes: [
    { path: '/', element: <LandingPage /> },
    { path: '/how-to-use', element: <HowToUsePage /> },
    { path: '/connect', element: <ConnectPage /> },
    { path: '/share-qr', element: <ShareQrDocsPage /> },
    { path: '/integrations', element: <IntegrationsPage /> },
    { path: '/jobs', element: <JobsPage /> },
    { path: '/pricing', element: <PricingPage /> },
    { path: '/about', element: <AboutPage /> },
    { path: '/checkout', element: <CheckoutPage /> },
  ],
};

export default marketingModule;
