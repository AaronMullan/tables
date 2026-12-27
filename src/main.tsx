import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeUIProvider, type Theme } from 'theme-ui';
import App from './App';

// The components rely only on Theme UI's default breakpoints and spacing
// scale. `useRootStyles: false` stops Theme UI from adding global styles
// (`box-sizing: border-box`, `body { margin: 0 }`) the layout wasn't built for.
const theme: Theme = { config: { useRootStyles: false } };

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeUIProvider theme={theme}>
      <App />
    </ThemeUIProvider>
  </StrictMode>,
);
