import { createRoot } from 'react-dom/client';
import CutoffCalculator from './components/CutoffCalculator';

const container = document.getElementById('cutoff-calculator-root');
if (container) {
  createRoot(container).render(<CutoffCalculator />);
}
