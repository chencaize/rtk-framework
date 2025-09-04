import { ModelClient, ServiceClient } from "@/loader";
import type { StoreDynamicStore, ServiceModule, ModelInjectProps, ModelAsyncResult } from "@/types";
import { KeyType } from "@/utils";
import { configureStore, combineReducers, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Reducer, AsyncThunkPayloadCreator, GetThunkAPI } from "@reduxjs/toolkit";

const baseReducer = (state = {}) => state;

class StoreClient {

    private type: string;

    private modelClient: ModelClient;
    private serviceClient: ServiceClient;

    private used = new Set<string>;

    private store: StoreDynamicStore;
    private asyncReducers: Record<string, Reducer> = {};
    private actions: Record<string, any> = {};

    constructor(modelClient: ModelClient, serviceClient: ServiceClient) {
        this.type = "STORE";

        this.modelClient = modelClient;
        this.serviceClient = serviceClient;

        this.store = configureStore({
            reducer: this.createRootReducer(),
            middleware: (getDefaultMiddleware) => getDefaultMiddleware({
                serializableCheck: false,
                thunk: {
                    extraArgument: { actions: this.actions }
                }
            })
        }) as StoreDynamicStore;

        this.store.asyncReducers = this.asyncReducers;
        this.store.injectReducer = this.injectReducer.bind(this);
    }

    public async loadAsync(param: string, keyType: number) {

        if (this.used.has(param + keyType)) {
            return;
        }

        this.used.add(param + keyType);

        if (!(await this.modelClient.loadAsync(param, keyType))) {
            console.error(`${this.type}:load ${param} failed...`);
            return;
        }

        const module = this.modelClient.getModule(param, keyType);
        const config = this.modelClient.getConfig(param, keyType);

        const name = config.name!;

        const { state = {}, effects = {}, reducers = {} } = module;

        const { service, extraservice } = config;

        // 注入 service
        await this.serviceClient.loadAsync(service!, KeyType.KeyOrName);
        const serviceModule = this.serviceClient.getModule(service!, KeyType.KeyOrName);
        const extraServiceModule: Record<string, ServiceModule> = {};

        for (const key of extraservice!) {
            await this.serviceClient.loadAsync(key, KeyType.KeyOrName)
            const service = this.serviceClient.getModule(key, KeyType.KeyOrName);
            extraServiceModule[key] = service;
        }

        const injected: ModelInjectProps = {
            service: serviceModule,
            extraservice: extraServiceModule,
        };

        const initialState = {
            ...Object.keys(effects!).reduce((acc, effectName) => {
                const key = `${effectName}Data`;
                return {
                    ...acc,
                    [key]: {
                        data: null,
                        loading: false,
                    }
                };
            }, {}),
            ...state,
        } as Record<string, ModelAsyncResult<unknown>>; //由effect自动生成的state 合并用户设定的默认state

        const asyncThunks: Record<string, ReturnType<typeof createAsyncThunk>> = {};
        Object.entries(effects!).forEach(([key, effect]) => {
            type EffectParams = Parameters<typeof effect>[0];
            type EffectReturn = ReturnType<typeof effect>;
            const payloadCreator: AsyncThunkPayloadCreator<EffectReturn, EffectParams, GetThunkAPI<unknown>> = async (payload, thunkAPI) => {
                try {
                    return await effect(payload, injected, thunkAPI);
                } catch (error) {
                    const _error = error as { message: string };
                    return thunkAPI.rejectWithValue(_error.message ?? 'Unknown error');
                }
            };

            asyncThunks[key] = createAsyncThunk<
                EffectReturn,
                EffectParams,
                GetThunkAPI<unknown>
            >(
                `${name}/${key}`,
                payloadCreator
            );
        });

        const slice = createSlice({
            name: name!,
            initialState,
            reducers: reducers!,
            extraReducers: (builder) => {
                Object.entries(asyncThunks).forEach(([key, thunk]) => {
                    const statusKey = `${key}Data`;

                    builder
                        .addCase(thunk.pending, (state) => {
                            const asyncState = state[statusKey];
                            asyncState.loading = true;
                        })
                        .addCase(thunk.fulfilled, (state, action) => {
                            const asyncState = state[statusKey];
                            asyncState.data = action.payload;
                            asyncState.loading = false;
                        })
                        .addCase(thunk.rejected, (state, action) => {
                            const asyncState = state[statusKey];
                            asyncState.data = action.payload;
                            asyncState.loading = false;
                        });
                });
            }
        });

        // 存储 actions
        const actions = {
            ...slice.actions,
            ...asyncThunks
        };
        this.actions[name] = actions;

        // 动态注入 reducer
        this.injectReducer(name, slice.reducer);
    }

    // 获取 store
    public getStore() {
        return this.store;
    }

    // 获取所有 actions
    public getActions() {
        return this.actions;
    }

    private createRootReducer() {
        return combineReducers({
            base: baseReducer,
            ...this.asyncReducers
        });
    }

    // 动态注入 reducer
    private injectReducer(key: string, reducer: Reducer) {
        if (this.asyncReducers[key]) {
            return; // 避免重复注入
        }

        this.asyncReducers[key] = reducer;

        this.store.replaceReducer(
            this.createRootReducer() as Reducer
        );
    }

}

export { StoreClient };
