import type { Dispatch } from "@reduxjs/toolkit";

interface ConnectedInjectProps {
    dispatch: Dispatch;
    model: any;
    extramodel: Record<string, any>;
    action: any;
    extraaction: Record<string, any>;
}

interface ConnectedProps {
    component: React.ComponentType<ConnectedInjectProps>;
    config?: {
        model?: string;
        extramodel?: string[];
        action?: string;
        extraaction?: string[];
    };
    title?: string;
}

export type {
    ConnectedInjectProps,
    ConnectedProps,
}