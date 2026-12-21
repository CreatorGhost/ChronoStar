import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from './page';

const OWNER = 'GOWNER111111111111111111111111111111111111111111111111111';

const mocks = vi.hoisted(() => ({
  getSchedules: vi.fn(),
  getStreams: vi.fn(),
  getDCA: vi.fn(),
}));

vi.mock('@/lib/store', () => ({
  useWallet: () => ({ address: OWNER, isConnected: true }),
}));

vi.mock('@/lib/api', () => ({
  api: {
    getSchedules: mocks.getSchedules,
    getStreams: mocks.getStreams,
    getDCA: mocks.getDCA,
  },
  getApiErrorMessage: (e: unknown) => String(e),
  isServiceUnavailableError: () => false,
}));

// Non-English strings, so a hardcoded English literal cannot pass for the
// localized one.
vi.mock('@/lib/i18n', () => ({
  useI18n: () => ({
    t: {
      dashboard: {
        title: 'Panel Principal',
        newVault: 'Nueva Bóveda',
        newStream: 'Nuevo Flujo',
        newDca: 'Nuevo DCA',
        allRoles: 'Todos',
        ownerRole: 'Propietario',
        recipientRole: 'Destinatario',
        noItems: 'Sin elementos.',
      },
    },
  }),
}));

vi.mock('@/components/Skeleton', () => ({
  DashboardSkeleton: () => <div data-testid="skeleton" />,
}));

vi.mock('@/components/ServiceUnavailableState', () => ({
  ServiceUnavailableState: () => <div data-testid="unavailable" />,
}));

vi.mock('@/types', () => ({
  dashboardSchedulesCsv: () => 'csv',
}));

vi.mock('next/link', () => ({
  default: ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

const NEW_ACTIONS = {
  vaults: { label: 'Nueva Bóveda', href: '/vault/new' },
  streams: { label: 'Nuevo Flujo', href: '/stream/new' },
  dca: { label: 'Nuevo DCA', href: '/dca/new' },
} as const;

function openDashboard(tab: keyof typeof NEW_ACTIONS) {
  Object.defineProperty(window, 'location', {
    writable: true,
    value: new URL(`http://localhost/dashboard?tab=${tab}`),
  });
  return render(<DashboardPage />);
}

describe('DashboardPage header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSchedules.mockResolvedValue([]);
    mocks.getStreams.mockResolvedValue([]);
    mocks.getDCA.mockResolvedValue([]);
    window.history.pushState = vi.fn();
  });

  afterEach(() => {
    cleanup();
  });

  it.each(Object.keys(NEW_ACTIONS) as (keyof typeof NEW_ACTIONS)[])(
    'renders one localized heading and one New action on the %s tab',
    async (tab) => {
      openDashboard(tab);
      const heading = await screen.findByRole('heading', { level: 1 });

      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(heading.textContent).toBe('Panel Principal');

      const { label, href } = NEW_ACTIONS[tab];
      const newLinks = screen
        .getAllByRole('link')
        .filter((link) => link.getAttribute('href')?.endsWith('/new'));
      expect(newLinks).toHaveLength(1);
      expect(newLinks[0].textContent).toBe(label);
      expect(newLinks[0].getAttribute('href')).toBe(href);
    },
  );

  it('does not render the old hardcoded English heading or New labels', async () => {
    openDashboard('vaults');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.queryByText('Dashboard')).toBeNull();
    expect(screen.queryByText(/^New (Vault|Stream|DCA)$/)).toBeNull();
  });
});
