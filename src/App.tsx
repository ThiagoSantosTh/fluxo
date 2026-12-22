import { Shell } from './layout/Shell';
import { AppProvider } from './store';

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
