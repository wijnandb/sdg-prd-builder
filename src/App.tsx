import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SectionView } from './components/SectionView';

function App() {
  return (
    <div className="h-screen flex flex-col bg-bg">
      <Header />
      <div className="flex-1 flex min-h-0">
        <Sidebar />
        <main className="flex-1 min-h-0 overflow-hidden">
          <SectionView />
        </main>
      </div>
    </div>
  );
}

export default App;
