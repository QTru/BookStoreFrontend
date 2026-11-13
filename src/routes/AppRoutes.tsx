import { Route, Routes } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout/MainLayout';
import Home from '@/pages/Home/Home';
import Catalogue from '@/pages/Catalogue/Catalogue';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="catalogue" element={<Catalogue />} />
      </Route>
    </Routes>
  );
}