import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';

vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  // The server cannot know the preference; the browser reports it on the first render.
  useReducedMotion: () => reduced,
}));

import DemoLoop from '@/components/showcase/DemoLoop';

let reduced: boolean | null = null;

it('hydrates cleanly and then shows the finished state for reduced motion', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const container = document.createElement('div');
  container.innerHTML = renderToString(<DemoLoop />);

  reduced = true;
  const onRecoverableError = vi.fn();
  await act(async () => {
    hydrateRoot(container, <DemoLoop />, { onRecoverableError });
  });

  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(container.textContent).toContain('Level up');
  expect(container.textContent).toContain('1,000 XP');
});
