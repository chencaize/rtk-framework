import { configureStore } from "@reduxjs/toolkit";
import type { Reducer } from "@reduxjs/toolkit";

interface StoreDynamicStore extends ReturnType<typeof configureStore> {
    asyncReducers?: Record<string, Reducer>;
    injectReducer?: (key: string, reducer: Reducer) => void;
}

export type {
    StoreDynamicStore
}