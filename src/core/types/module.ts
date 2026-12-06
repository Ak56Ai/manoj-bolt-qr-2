import type { ReactNode } from 'react';
import type { RouteObject } from 'react-router-dom';

export interface DashboardTab {
  id: string;
  label: string;
  icon: ReactNode;
  component: ReactNode;
  order: number;
}

export interface ViewerAction {
  id: string;
  matches: (context: { level: string }) => boolean;
  component: (data: {
    templateKey?: string | null;
    profile: Record<string, unknown>;
    socialLinks: Array<{ platform: string; handle: string }>;
    education: unknown[];
    experience: unknown[];
  }) => ReactNode;
}

export interface Module {
  id: string;
  routes: RouteObject[];
  dashboardTabs?: DashboardTab[];
  viewerActions?: ViewerAction[];
}
