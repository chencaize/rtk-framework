import type { ServiceModule, ServiceConfig } from "./service";
import type { ModelModule, ModelConfig } from "./model";
import type { PageModule, PageConfig } from "./page";
import type { LayoutModule, LayoutConfig } from "./layout";

type FrameWorkConfig = {
    serviceModule: Record<string, { default: ServiceModule }>,
    serviceConfig: Record<string, { default: ServiceConfig }>,
    serviceAsyncModule: Record<string, () => Promise<{ default: ServiceModule }>>,
    serviceAsyncConfig: Record<string, () => Promise<{ default: ServiceConfig }>>,
    serviceNameToKey: Record<string, string>,
    modelModule: Record<string, { default: ModelModule }>,
    modelConfig: Record<string, { default: ModelConfig }>,
    modelAsyncModule: Record<string, () => Promise<{ default: ModelModule }>>,
    modelAsyncConfig: Record<string, () => Promise<{ default: ModelConfig }>>,
    modelNameToKey: Record<string, string>,
    pageModule: Record<string, { default: PageModule }>,
    pageConfig: Record<string, { default: PageConfig }>,
    pageAsyncModule: Record<string, () => Promise<{ default: PageModule }>>,
    pageAsyncConfig: Record<string, () => Promise<{ default: PageConfig }>>,
    pageNameToKey: Record<string, string>,
    layoutModule: Record<string, { default: LayoutModule }>,
    layoutConfig: Record<string, { default: LayoutConfig }>,
    layoutAsyncModule: Record<string, () => Promise<{ default: LayoutModule }>>,
    layoutAsyncConfig: Record<string, () => Promise<{ default: LayoutConfig }>>,
    layoutNameToKey: Record<string, string>,
    defaultLayout: string,
}

export type {
    FrameWorkConfig,
}