import { KeyType, generateKeyFromPath, isEmpty } from "@/utils";

abstract class AbstractLoaderClient<ModuleType, ConfigType> {
    protected type: any; // the type of loader

    protected moduleLoaders: Record<string, ModuleType> = {}; // key -> val
    protected configLoaders: Record<string, ConfigType> = {}; // key -> val

    protected moduleAsyncLoaders: Record<string, () => Promise<ModuleType>> = {}; // key -> val
    protected configAsyncLoaders: Record<string, () => Promise<ConfigType>> = {}; // key -> val

    protected modules: Record<string, ModuleType> = {}; // name -> val
    protected configs: Record<string, ConfigType> = {}; // name -> val

    protected usedName = new Set<string>;

    protected nameToKeyManual: Record<string, string> = {}; // name -> key
    protected nameToKeyAuto: Record<string, string> = {}; // name -> key

    constructor(moduleLoaders: Record<string, { default: ModuleType }>,
        configLoaders: Record<string, { default: ConfigType }>, moduleAsyncLoaders: Record<string, () => Promise<{ default: ModuleType }>>,
        configAsyncLoaders: Record<string, () => Promise<{ default: ConfigType }>>, nameToKey: Record<string, string>) {
        this.nameToKeyManual = nameToKey;

        Object.entries(configAsyncLoaders).forEach(([path, loader]) => {
            const key = generateKeyFromPath(path);
            this.configAsyncLoaders[key] = async () => (await loader()).default;
        });

        Object.entries(configLoaders).forEach(([path, loader]) => {
            const key = generateKeyFromPath(path);
            this.configLoaders[key] = loader.default;
        });

        Object.entries(moduleAsyncLoaders).forEach(([path, loader]) => {
            const key = generateKeyFromPath(path);
            this.moduleAsyncLoaders[key] = async () => (await loader()).default;

            if (!this.configAsyncLoaders[key]) {
                this.configAsyncLoaders[key] = async () => await this.buildConfig({}, key);
            }
            if (!this.configLoaders[key]) {
                this.configLoaders[key] = this.buildConfig({}, key);
            }
        });

        Object.entries(moduleLoaders).forEach(([path, loader]) => {
            const key = generateKeyFromPath(path);
            this.moduleLoaders[key] = loader.default;

            if (!this.configAsyncLoaders[key]) {
                this.configAsyncLoaders[key] = async () => await this.buildConfig({}, key);
            }
            if (!this.configLoaders[key]) {
                this.configLoaders[key] = this.buildConfig({}, key);
            }
        });
    }

    protected abstract buildConfig(config: any, key: string): any;

    public getKey(param: string, keyType: number) {
        let result;
        switch (keyType) {
            case KeyType.Key: {
                result = param;
            } break;
            case KeyType.Name: {
                result = this.nameToKeyManual[param] ?? this.nameToKeyAuto[param];
            } break;
            case KeyType.Path: {
                result = generateKeyFromPath(param);
            } break;
            case KeyType.KeyOrName: {
                if (this.moduleLoaders[param] || this.moduleAsyncLoaders[param] || this.configLoaders[param] || this.configAsyncLoaders[param]) {
                    result = param;
                } else {
                    result = this.nameToKeyManual[param] ?? this.nameToKeyAuto[param];
                }
            } break;
            default: {
                result = param;
            } break;
        }

        if (isEmpty(result)) {
            console.warn(`${this.type}: GetKey may failed , param:${param} type:${keyType} result:${result}`)
        }

        return result;
    }

    public getType() {
        return this.type;
    }

    public getModuleLoadersKeys() {
        return Object.keys(this.moduleLoaders);
    }

    public getConfigLoadersKeys() {
        return Object.keys(this.configLoaders);
    }

    public getModuleAsyncLoadersKeys() {
        return Object.keys(this.moduleAsyncLoaders);
    }

    public getgetConfigAsyncLoadersKeys() {
        return Object.keys(this.configAsyncLoaders);
    }

    public getModuleLoader(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        return this.moduleLoaders[key];
    }

    public getConfigLoader(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        return this.configLoaders[key];
    }

    public getModuleAsyncLoader(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        return this.moduleAsyncLoaders[key];
    }

    public getConfigAsyncLoader(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        return this.configAsyncLoaders[key];
    }

    public getModule(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        return this.modules[key];
    }

    public getConfig(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        return this.configs[key];
    }

    public loadModule(param: string, keyType: number) {
        const key = this.getKey(param, keyType);

        if (this.modules[key]) {
            return true;
        }

        if (!this.moduleLoaders[key]) {
            console.warn(`${this.type}-loadModule:${key} is not exist in moduleLoaders...`);
            return false;
        }

        this.modules[key] = this.moduleLoaders[key];

        const config = this.configs[key] as { name: string };

        if (config && config.name !== key) {
            this.modules[config.name] = this.modules[key];
        }

        return true;
    }

    public loadConfig(param: string, keyType: number) {
        const key = this.getKey(param, keyType);

        if (this.configs[key]) {
            return true;
        }

        if (!this.configLoaders[key]) {
            console.warn(`${this.type}-loadConfig:${key} is not exist in configLoaders...`);
            return false;
        }

        const _config = this.configLoaders[key];
        const config = this.buildConfig(_config, key);
        const name = (config as unknown as { name: string }).name;

        if (this.usedName.has(name) || this.usedName.has(key)) {
            console.error(`${this.type}-loadConfig:Duplicated name ${name}`);
            return false;
        }

        this.configs[key] = config;

        if (name !== key) {
            this.nameToKeyAuto[name] = key;
            this.usedName.add(key);
        }

        this.usedName.add(name);

        return true;
    }

    public async load(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        if (this.loadConfig(key, KeyType.Key) && this.loadModule(key, KeyType.Key)) {
            return true;
        }
        return false;
    }

    public async loadModuleAsync(param: string, keyType: number) {
        const key = this.getKey(param, keyType);

        if (this.modules[key]) {
            return true;
        }

        if (!this.moduleAsyncLoaders[key]) {
            console.warn(`${this.type}-loadModuleAsync:${key} is not exist in moduleAsyncLoaders...`);
            return false;
        }

        this.modules[key] = await this.moduleAsyncLoaders[key]();

        const config = this.configs[key] as { name: string };

        if (config && config.name !== key) {
            this.modules[config.name] = this.modules[key];
        }

        return true;
    }

    public async loadConfigAsync(param: string, keyType: number) {
        const key = this.getKey(param, keyType);

        if (this.configs[key]) {
            return true;
        }

        if (!this.configAsyncLoaders[key]) {
            console.warn(`${this.type}-loadConfigAsync:${key} is not exist in configAsyncLoaders...`);
            return false;
        }

        const _config = await this.configAsyncLoaders[key]();
        const config = this.buildConfig(_config, key);

        const name = (config as unknown as { name: string }).name;

        if (this.usedName.has(name) || this.usedName.has(key)) {
            console.error(`${this.type}-loadConfigAsync:Duplicated name ${name}`);
            return false;
        }

        this.configs[key] = config;

        if (name !== key) {
            this.nameToKeyAuto[name] = key;
            this.usedName.add(key);
        }

        this.usedName.add(name);

        return true;
    }

    public async loadAsync(param: string, keyType: number) {
        const key = this.getKey(param, keyType);
        if (await this.loadConfigAsync(key, KeyType.Key) && await this.loadModuleAsync(key, KeyType.Key)) {
            return true;
        }
        return false;
    }
}

export { AbstractLoaderClient };