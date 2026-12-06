import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { moduleRegistry } from './moduleRegistry';
import type { BiodataBadgeLevel } from '@/core/ui/BiodataViewer';
import type { BiodataViewerData } from '@/core/ui/BiodataViewer';

export function renderViewerActions(data: BiodataViewerData, level: BiodataBadgeLevel): ReactNode[] {
  return moduleRegistry
    .flatMap((module) => module.viewerActions ?? [])
    .filter((action) => action.matches({ level }))
    .map((action) => <Fragment key={action.id}>{action.component(data as never)}</Fragment>);
}
