import type { ServiceModule, ServiceConfig } from "@/types";
import { AbstractLoaderClient } from "@/loader";

class ServiceClient extends AbstractLoaderClient<ServiceModule, ServiceConfig> {

    constructor(
        moduleLoaders: Record<string, { default: ServiceModule }>,
        configLoaders: Record<string, { default: ServiceConfig }>, moduleAsyncLoaders: Record<string, () => Promise<{ default: ServiceModule }>>,
        configAsyncLoaders: Record<string, () => Promise<{ default: ServiceConfig }>>, nameToKey: Record<string, string>
    ) {
        super(moduleLoaders, configLoaders, moduleAsyncLoaders, configAsyncLoaders, nameToKey);

        this.type = "SERVICE";
    }

    buildConfig(config: any, key: string) {
        return {
            ...config,
            name: config.name ?? key,
        }
    }
}

export { ServiceClient };
