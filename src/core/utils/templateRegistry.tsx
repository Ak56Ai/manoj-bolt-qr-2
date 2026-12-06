import { createContext, useContext, type ReactNode } from 'react';
import type { TemplateDefinition, TemplateRegistry } from '@/core/types/template';

const TemplateRegistryContext = createContext<TemplateRegistry | null>(null);

export function TemplateRegistryProvider({ registry, children }: { registry: TemplateRegistry; children: ReactNode }) {
  return <TemplateRegistryContext.Provider value={registry}>{children}</TemplateRegistryContext.Provider>;
}

export function useTemplateRegistry(): TemplateRegistry {
  const registry = useContext(TemplateRegistryContext);
  if (!registry) throw new Error('TemplateRegistryProvider is required');
  return registry;
}

export function resolveTemplate(registry: TemplateRegistry, key: string | null | undefined): TemplateDefinition {
  return registry[key ?? ''] ?? registry.classic;
}
