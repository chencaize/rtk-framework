import type { ServiceModule } from "./service";

type ModelInjectProps = {
    service: ServiceModule;
    extraservice: Record<string, ServiceModule>;
};

interface ModelAsyncResult<T = unknown> {
    data: T | null;
    loading: boolean;
    message?: string;
};

type ModelModule<S = Record<string, unknown>> = {
    state?: S;
    effects?: Record<string, (payload: unknown, inject: ModelInjectProps, thunkAPI: unknown) => unknown>;
    reducers?: Record<string, (state: unknown, action: unknown) => void>;
    error?: boolean
};

type ModelConfig = {
    name?: string;
    service?: string;
    extraservice?: string[];
};

export type {
    ModelInjectProps,
    ModelAsyncResult,
    ModelModule,
    ModelConfig
}