import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Resellers from './pages/Resellers';
import Inventory from './pages/Inventory';
import Deliveries from './pages/Deliveries';
import Collections from './pages/Collections';

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/resellers" element={<Resellers />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/deliveries" element={<Deliveries />} />
          <Route path="/collections" element={<Collections />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
