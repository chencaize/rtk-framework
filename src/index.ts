import { StoreClient, RouterClient } from "@/core";
import { ServiceClient, ModelClient, PageClient, LayoutClient } from "@/loader";
import { shallowEqual, useSelector } from "react-redux";
import { KeyType } from "@/utils";
import type { FrameWorkConfig, ServiceModule } from "@/types";
import { useMemo } from "react";
import { useDispatch } from "react-redux";
import type { Action, EnhancedStore, Dispatch } from "@reduxjs/toolkit";

let store: EnhancedStore;
let actions: Record<string, Action>;
let serviceClient: ServiceClient;
let appDispatch: Dispatch;

class RTKFrameWork {

    private static instance: RTKFrameWork;

    private serviceClient: ServiceClient;
    private modelClient: ModelClient;
    private pageClient: PageClient;
    private layoutClient: LayoutClient;

    private storeClient: StoreClient;
    private routerClient: RouterClient;

    static init(config: FrameWorkConfig) {
        if (!this.instance) {
            this.instance = new RTKFrameWork(config);

            store = this.instance.storeClient.getStore();
            actions = this.instance.storeClient.getActions();
            serviceClient = this.instance.serviceClient;
            appDispatch = store.dispatch;
        }
        return this.instance;
    }

    constructor(config: FrameWorkConfig) {
        const {
            serviceModule = {},
            serviceConfig = {},
            serviceAsyncModule = {},
            serviceAsyncConfig = {},
            serviceNameToKey = {},
            modelModule = {},
            modelConfig = {},
            modelAsyncModule = {},
            modelAsyncConfig = {},
            modelNameToKey = {},
            pageModule = {},
            pageConfig = {},
            pageAsyncModule = {},
            pageAsyncConfig = {},
            pageNameToKey = {},
            layoutModule = {},
            layoutConfig = {},
            layoutAsyncModule = {},
            layoutAsyncConfig = {},
            layoutNameToKey = {},
            defaultLayout = ""
        } = config;
        this.serviceClient = new ServiceClient(serviceModule, serviceConfig, serviceAsyncModule, serviceAsyncConfig, serviceNameToKey);

        this.modelClient = new ModelClient(modelModule, modelConfig, modelAsyncModule, modelAsyncConfig, modelNameToKey);

        this.pageClient = new PageClient(pageModule, pageConfig, pageAsyncModule, pageAsyncConfig, pageNameToKey, defaultLayout);

        this.layoutClient = new LayoutClient(layoutModule, layoutConfig, layoutAsyncModule, layoutAsyncConfig, layoutNameToKey);

        this.storeClient = new StoreClient(this.modelClient, this.serviceClient);

        this.routerClient = new RouterClient(this.layoutClient, this.pageClient, this.storeClient);
    }

    public createRouter() {
        return this.routerClient.createRouter();
    }

    public store() {
        return this.storeClient.getStore();
    }
}

const appService = (param: string, keyType: number = KeyType.KeyOrName) => {
    return serviceClient.getModule(param, keyType);
}

const appServices = (params: string[], keyType: number = KeyType.KeyOrName) => {
    return params.reduce((acc, param) => {
        acc[param] = serviceClient.getModule(param, keyType);
        return acc;
    }, {} as Record<string, ServiceModule>);
}

const useAppService = (param: string, keyType: number = KeyType.KeyOrName) => {
    const service = useMemo(() => serviceClient.getModule(param, keyType), [param]);
    return service;
};

const useAppServices = (params: string[], keyType: number = KeyType.KeyOrName) => {
    const result = useMemo(() => {
        return params.reduce((acc, param) => {
            acc[param] = serviceClient.getModule(param, keyType);
            return acc;
        }, {} as Record<string, ServiceModule>);
    }, [params.join(",")]);

    return result;
}

const appState = (param: string) => {
    return store.getState()[param];
}

const appStates = (params: string[]) => {
    const state = store.getState();

    return params.reduce((acc, param) => {
        acc[param] = state[param];
        return acc;
    }, {} as Record<string, any>);
}

const appAction = (param: string) => {
    return actions[param];
}

const appActions = (params: string[]) => {
    return params.reduce((acc, param) => {
        acc[param] = actions[param];
        return acc;
    }, {} as Record<string, any>);
}

const useAppDispatch = () => {
    type Dispatch = typeof store.dispatch;
    return useDispatch<Dispatch>();
}

const useAppState = (param: string) => {
    type State = ReturnType<typeof store.getState>;
    const selector = useMemo(() => {
        return (state: State) => state[param];
    }, [param]);
    return useSelector(selector, shallowEqual);
};

const useAppStates = (params: string[]) => {
    type State = ReturnType<typeof store.getState>;

    const selector = useMemo(() => {
        return (state: State) => {
            const result: Record<string, State[string]> = {};
            params.forEach(param => {
                result[param] = state[param];
            });
            return result;
        };
    }, [params.join(',')]);

    return useSelector(selector, shallowEqual);
};

const useAppAction = (param: string) => {
    const result = useMemo(() => {
        return actions[param];
    }, [param]);
    return result;
};

const useAppActions = (params: string[]) => {

    const result = useMemo(() => {
        return params.reduce((acc, param) => {
            acc[param] = actions[param];
            return acc;
        }, {} as Record<string, any>);
    }, [params.join(",")]);

    return result;
};

export {
    RTKFrameWork,
    appService,
    appServices,
    useAppService,
    useAppServices,
    appState,
    appStates,
    useAppState,
    useAppStates,
    appAction,
    appActions,
    useAppAction,
    useAppActions,
    appDispatch,
    useAppDispatch,
}