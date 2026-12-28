import { useEffect, useState } from 'react';
import Layout from './components/Layout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import EditalPage from './pages/EditalPage.jsx';
import SimuladosPage from './pages/SimuladosPage.jsx';
import CicloPage from './pages/CicloPage.jsx';
import FlashcardsPage from './pages/FlashcardsPage.jsx';
import LegislacaoPage from './pages/LegislacaoPage.jsx';
import DiscursivaPage from './pages/DiscursivaPage.jsx';
import BackupPage from './pages/BackupPage.jsx';

const ROUTES = ['dashboard', 'edital', 'simulados', 'ciclo', 'flashcards', 'legislacao', 'discursiva', 'backup'];

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  const [route, queryStr] = raw.split('?');
  const safeRoute = ROUTES.includes(route) ? route : 'dashboard';
  const params = new URLSearchParams(queryStr || '');
  return { route: safeRoute, params };
}

export default function App() {
  const [nav, setNav] = useState(() => parseHash());

  useEffect(() => {
    const onHashChange = () => setNav(parseHash());
    window.addEventListener('hashchange', onHashChange);
    if (!window.location.hash) {
      window.location.hash = '#/dashboard';
    }
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (route, query = {}) => {
    const params = new URLSearchParams(query).toString();
    window.location.hash = params ? `#/${route}?${params}` : `#/${route}`;
  };

  let page;
  switch (nav.route) {
    case 'edital':
      page = <EditalPage params={nav.params} navigate={navigate} />;
      break;
    case 'simulados':
      page = <SimuladosPage params={nav.params} navigate={navigate} />;
      break;
    case 'ciclo':
      page = <CicloPage params={nav.params} navigate={navigate} />;
      break;
    case 'flashcards':
      page = <FlashcardsPage params={nav.params} navigate={navigate} />;
      break;
    case 'legislacao':
      page = <LegislacaoPage params={nav.params} navigate={navigate} />;
      break;
    case 'discursiva':
      page = <DiscursivaPage navigate={navigate} />;
      break;
    case 'backup':
      page = <BackupPage navigate={navigate} />;
      break;
    default:
      page = <DashboardPage navigate={navigate} />;
      break;
  }

  return (
    <Layout activeRoute={nav.route} navigate={navigate}>
      {page}
    </Layout>
  );
}
