import React, { Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';

const HomePage = React.lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const ExplorePage = React.lazy(() => import('@/pages/ExplorePage').then((m) => ({ default: m.ExplorePage })));
const MapPage = React.lazy(() => import('@/pages/MapPage').then((m) => ({ default: m.MapPage })));
const DivisionsListPage = React.lazy(() =>
  import('@/pages/DivisionsListPage').then((m) => ({ default: m.DivisionsListPage }))
);
const DivisionPage = React.lazy(() => import('@/pages/DivisionPage').then((m) => ({ default: m.DivisionPage })));
const DistrictsListPage = React.lazy(() =>
  import('@/pages/DistrictsListPage').then((m) => ({ default: m.DistrictsListPage }))
);
const DistrictPage = React.lazy(() => import('@/pages/DistrictPage').then((m) => ({ default: m.DistrictPage })));
const UpazilasListPage = React.lazy(() =>
  import('@/pages/UpazilasListPage').then((m) => ({ default: m.UpazilasListPage }))
);
const UpazilaPage = React.lazy(() => import('@/pages/UpazilaPage').then((m) => ({ default: m.UpazilaPage })));
const DestinationPage = React.lazy(() =>
  import('@/pages/DestinationPage').then((m) => ({ default: m.DestinationPage }))
);
const CategoryPage = React.lazy(() => import('@/pages/CategoryPage').then((m) => ({ default: m.CategoryPage })));
const TravelPlannerPage = React.lazy(() =>
  import('@/pages/TravelPlannerPage').then((m) => ({ default: m.TravelPlannerPage }))
);
const TravelGuidesPage = React.lazy(() =>
  import('@/pages/TravelGuidesPage').then((m) => ({ default: m.TravelGuidesPage }))
);
const TravelGuideDetailPage = React.lazy(() =>
  import('@/pages/TravelGuidesPage').then((m) => ({ default: m.TravelGuideDetailPage }))
);
const HotelsPage = React.lazy(() => import('@/pages/HotelsPage').then((m) => ({ default: m.HotelsPage })));
const FoodPage = React.lazy(() => import('@/pages/FoodPage').then((m) => ({ default: m.FoodPage })));
const WishlistPage = React.lazy(() => import('@/pages/WishlistPage').then((m) => ({ default: m.WishlistPage })));
const ProfilePage = React.lazy(() => import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AdminPage = React.lazy(() => import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const AboutPage = React.lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = React.lazy(() => import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const PageLoader: React.FC = () => (
  <div className="container mx-auto px-4 py-16">
    <div className="animate-pulse space-y-6">
      <div className="h-10 w-64 rounded-2xl bg-forest-100" />
      <div className="h-64 w-full rounded-3xl bg-forest-100/70" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-56 rounded-3xl bg-forest-100/60" />
        <div className="h-56 rounded-3xl bg-forest-100/60" />
        <div className="h-56 rounded-3xl bg-forest-100/60" />
      </div>
    </div>
  </div>
);

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>;
}

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <Layout />,
      children: [
        { index: true, element: withSuspense(<HomePage />) },
        { path: 'explore', element: withSuspense(<ExplorePage />) },
        { path: 'map', element: withSuspense(<MapPage />) },
        { path: 'divisions', element: withSuspense(<DivisionsListPage />) },
        { path: 'division/:slug', element: withSuspense(<DivisionPage />) },
        { path: 'districts', element: withSuspense(<DistrictsListPage />) },
        { path: 'district/:slug', element: withSuspense(<DistrictPage />) },
        { path: 'upazilas', element: withSuspense(<UpazilasListPage />) },
        { path: 'upazila/:slug', element: withSuspense(<UpazilaPage />) },
        { path: 'places', element: withSuspense(<ExplorePage />) },
        { path: 'places/:slug', element: withSuspense(<DestinationPage />) },
        { path: 'category/:slug', element: withSuspense(<CategoryPage />) },
        { path: 'travel-planner', element: withSuspense(<TravelPlannerPage />) },
        { path: 'travel-guides', element: withSuspense(<TravelGuidesPage />) },
        { path: 'travel-guides/:slug', element: withSuspense(<TravelGuideDetailPage />) },
        { path: 'hotels', element: withSuspense(<HotelsPage />) },
        { path: 'food', element: withSuspense(<FoodPage />) },
        { path: 'wishlist', element: withSuspense(<WishlistPage />) },
        { path: 'profile', element: withSuspense(<ProfilePage />) },
        { path: 'admin', element: withSuspense(<AdminPage />) },
        { path: 'about', element: withSuspense(<AboutPage />) },
        { path: 'contact', element: withSuspense(<ContactPage />) },
        { path: '*', element: withSuspense(<NotFoundPage />) },
      ],
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  }
);

