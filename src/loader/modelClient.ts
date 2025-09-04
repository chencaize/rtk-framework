import type { ModelModule, ModelConfig } from "@/types";
import { AbstractLoaderClient } from "@/loader";

class ModelClient extends AbstractLoaderClient<ModelModule, ModelConfig> {

    constructor(
        moduleLoaders: Record<string, { default: ModelModule }>,
        configLoaders: Record<string, { default: ModelConfig }>, moduleAsyncLoaders: Record<string, () => Promise<{ default: ModelModule }>>,
        configAsyncLoaders: Record<string, () => Promise<{ default: ModelConfig }>>, nameToKey: Record<string, string>
    ) {
        super(moduleLoaders, configLoaders, moduleAsyncLoaders, configAsyncLoaders, nameToKey);

        this.type = "MODEL";
    }

    buildConfig(config: any, key: string) {
        return {
            ...config,
            name: config.name ?? key,
            service: config.service ?? key,
            extraservice: config.extraservice ?? [],
        }
    }
}

export { ModelClient };
