import type { TemplateRegistry } from '@/core/types/template';
import ClassicTemplate from './free/classic/Template';
import classicMeta from './free/classic/meta';
import ModernTemplate from './free/modern/Template';
import modernMeta from './free/modern/meta';
import MinimalTemplate from './free/minimal/Template';
import minimalMeta from './free/minimal/meta';
import ExecutiveTemplate from './paid/executive/Template';
import executiveMeta from './paid/executive/meta';
import CreativeTemplate from './paid/creative/Template';
import creativeMeta from './paid/creative/meta';

export const templateRegistry: TemplateRegistry = {
  classic: { component: ClassicTemplate, meta: classicMeta },
  modern: { component: ModernTemplate, meta: modernMeta },
  minimal: { component: MinimalTemplate, meta: minimalMeta },
  executive: { component: ExecutiveTemplate, meta: executiveMeta },
  creative: { component: CreativeTemplate, meta: creativeMeta },
};
