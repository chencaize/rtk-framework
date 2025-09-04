import type { PageModule, PageConfig } from "@/types";
import { AbstractLoaderClient } from "@/loader";
import { DefaultLayout } from "@/utils";

class PageClient extends AbstractLoaderClient<PageModule, PageConfig> {

    private defaultLayout: string = DefaultLayout;

    constructor(
        moduleLoaders: Record<string, { default: PageModule }>,
        configLoaders: Record<string, { default: PageConfig }>, moduleAsyncLoaders: Record<string, () => Promise<{ default: PageModule }>>,
        configAsyncLoaders: Record<string, () => Promise<{ default: PageConfig }>>, nameToKey: Record<string, string>, defaultLayout: string
    ) {
        super(moduleLoaders, configLoaders, moduleAsyncLoaders, configAsyncLoaders, nameToKey);

        this.type = "PAGE";

        this.defaultLayout = defaultLayout;
    }

    buildConfig(config: any, key: string) {
        return {
            ...config,
            name: config.name ?? key,
            path: config.path ?? key,
            ignore: config.ignore ?? false,
            layout: config.layout ?? this.defaultLayout,
            model: config.model ?? key,
            extramodel: config.extramodel ?? [],
            action: config.action ?? key,
            extraaction: config.extraaction ?? [],
        }
    }
}

export { PageClient };
