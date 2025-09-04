import { withConnected, withLayoutConnected } from "@/components";
import type { ConnectedInjectProps, PageModule, LayoutModule } from "@/types";
import type { RouteObject } from "react-router-dom";
import { Navigate, Outlet } from "react-router-dom";
import { isEmpty, KeyType } from "@/utils";
import { PageClient, LayoutClient } from "@/loader";
import { StoreClient } from "@/core";
import { Spin } from "antd";

interface PageConfig {
    path: string;
    title?: string;
    model: string;
    extramodel: string[];
    action: string;
    extraaction: string[];
    component: () => Promise<PageModule>;
};

interface LayoutConfig {
    path?: string;
    title?: string;
    indexRoute?: string;
    component?: () => Promise<LayoutModule>;
    children: PageConfig[];
};

const Error = <div>error</div>
const Loading = <Spin />

class RouterClient {

    private type: string;

    private layoutClient: LayoutClient;
    private pageClient: PageClient;
    private storeClient: StoreClient;

    private router?: ReturnType<typeof this.createRouterHelper>[];

    constructor(layoutClient: LayoutClient, pageClient: PageClient, storeClient: StoreClient) {
        this.type = "ROUTER";
        void this.type; // avoid unused warning

        this.layoutClient = layoutClient;
        this.pageClient = pageClient;
        this.storeClient = storeClient;
    }

    public createRouter() {
        if (!isEmpty(this.router)) {
            return this.router;
        }

        const layoutConfig: Record<string, LayoutConfig> = {};

        const layoutKeys = this.layoutClient.getModuleAsyncLoadersKeys();

        layoutKeys.forEach(key => {
            if (!this.layoutClient.loadConfig(key, KeyType.Key)) {
                return;
            }

            const config = this.layoutClient.getConfig(key, KeyType.Key);

            if (config.ignore) {
                return;
            }

            layoutConfig[key] = {
                path: config.path,
                title: config.title,
                indexRoute: config.indexRoute,
                component: this.layoutClient.getModuleAsyncLoader(key, KeyType.Key),
                children: [],
            }
        })

        const pageKeys = this.pageClient.getModuleAsyncLoadersKeys();

        pageKeys.forEach(key => {
            if (!this.pageClient.loadConfig(key, KeyType.Key)) {
                return;
            }

            const config = this.pageClient.getConfig(key, KeyType.Key);

            if (config.ignore) {
                return;
            }

            const layoutName = config.layout ?? "";

            layoutConfig[layoutName].children.push({
                path: config.path!,
                title: config.title,
                model: config.model!,
                extramodel: config.extramodel!,
                action: config.action!,
                extraaction: config.extraaction!,
                component: this.pageClient.getModuleAsyncLoader(key, KeyType.Key),
            })
        })

        this.router = [];

        layoutKeys.forEach(key => {
            this.router!.push(this.createRouterHelper(layoutConfig[key]));
        });

        return this.router;
    }

    private createRouterHelper(layout: LayoutConfig) {
        const { path: layoutPath, title: layoutTitle, indexRoute, component: LayoutComponentFunc, children } = layout;

        const childRoutes: RouteObject[] = [];

        if (indexRoute) {
            childRoutes.push({
                index: true,
                element: <Navigate to={indexRoute} replace />
            })
        }

        children.forEach(item => {
            const {
                path,
                title,
                model,
                extramodel,
                action,
                extraaction,
                component: ComponentFunc
            } = item;

            const lazyFunc = async () => {

                if (!ComponentFunc) {
                    return { Component: () => Error }
                }

                await this.storeClient.loadAsync(model, KeyType.KeyOrName);

                for (const key of extramodel!) {
                    await this.storeClient.loadAsync(key, KeyType.KeyOrName);
                }

                const OriginalComponent = (await ComponentFunc()) as React.ComponentType<ConnectedInjectProps>;

                if (!OriginalComponent) {
                    return { Component: () => Error }
                }

                const WrappedComponent = withConnected({
                    component: OriginalComponent,
                    config: {
                        model: model,
                        extramodel: extramodel,
                        action: action,
                        extraaction: extraaction,
                    },
                    title
                });
                return { Component: WrappedComponent };
            };

            childRoutes.push({
                path,
                lazy: lazyFunc,
                hydrateFallbackElement: Loading,
            });
        })

        const lazyFunc = async () => {
            if (!LayoutComponentFunc) {
                return { Component: () => <Outlet /> };
            }

            const OriginalComponent = (await LayoutComponentFunc()) as React.ComponentType<ConnectedInjectProps>;

            if (!OriginalComponent) {
                return { Component: () => <Outlet /> };
            }

            const WrappedComponent = withLayoutConnected({
                component: OriginalComponent,
                title: layoutTitle
            });
            return { Component: WrappedComponent };
        }

        return {
            path: layoutPath,
            lazy: lazyFunc,
            children: childRoutes,
            hydrateFallbackElement: Loading,
        };
    }
}

export { RouterClient };