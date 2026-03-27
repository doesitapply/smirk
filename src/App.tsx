import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Fleet } from './pages/Fleet';
import { Arsenal } from './pages/Arsenal';
import { Comms } from './pages/Comms';
import { Infrastructure } from './pages/Infrastructure';
import { Sandbox } from './pages/Sandbox';
import { MemoryPalace } from './pages/MemoryPalace';
import { SecurityPolicy } from './pages/SecurityPolicy';
import { Runs } from './pages/Runs';
import { Settings } from './pages/Settings';
import { Governor } from './pages/Governor';
import { Prompts } from './pages/Prompts';
import { Embeddings } from './pages/Embeddings';
import { Incidents } from './pages/Incidents';
import { Tools } from './pages/Tools';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="runs" element={<Runs />} />
          <Route path="skills" element={<Arsenal />} />
          <Route path="tools" element={<Tools />} />
          <Route path="memory" element={<MemoryPalace />} />
          <Route path="sandbox" element={<Sandbox />} />
          <Route path="fleet" element={<Fleet />} />
          <Route path="comms" element={<Comms />} />
          <Route path="infrastructure" element={<Infrastructure />} />
          <Route path="security" element={<SecurityPolicy />} />
          <Route path="settings" element={<Settings />} />
          <Route path="governor" element={<Governor />} />
          <Route path="prompts" element={<Prompts />} />
          <Route path="embeddings" element={<Embeddings />} />
          <Route path="incidents" element={<Incidents />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
