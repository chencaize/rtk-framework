import type { LayoutModule, LayoutConfig } from "@/types";
import { AbstractLoaderClient } from "@/loader";
import { DefaultLayout } from "@/utils";

class LayoutClient extends AbstractLoaderClient<LayoutModule, LayoutConfig> {

    constructor(
        moduleLoaders: Record<string, { default: LayoutModule }>,
        configLoaders: Record<string, { default: LayoutConfig }>, moduleAsyncLoaders: Record<string, () => Promise<{ default: LayoutModule }>>,
        configAsyncLoaders: Record<string, () => Promise<{ default: LayoutConfig }>>, nameToKey: Record<string, string>
    ) {
        if (!moduleLoaders[DefaultLayout]) {
            moduleLoaders[DefaultLayout] = { default: undefined };
        }
        if (!moduleAsyncLoaders[DefaultLayout]) {
            moduleAsyncLoaders[DefaultLayout] = async () => { return { default: undefined } };
        }
        if (!configLoaders[DefaultLayout]) {
            configLoaders[DefaultLayout] = { default: { ignore: false } };
        }
        if (!configAsyncLoaders[DefaultLayout]) {
            configAsyncLoaders[DefaultLayout] = async () => { return { default: { ignore: false } } };
        }

        super(moduleLoaders, configLoaders, moduleAsyncLoaders, configAsyncLoaders, nameToKey);

        this.type = "LAYOUT";
    }

    buildConfig(config: any, key: string) {
        return {
            ...config,
            name: config.name ?? key,
            path: config.path ?? key,
            ignore: config.ignore ?? false,
        }
    }
}

export { LayoutClient };
