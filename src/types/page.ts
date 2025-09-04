type PageModule = React.ComponentType;

type PageConfig = {
    name?: string;
    path?: string;
    ignore?: boolean;
    title?: string;
    layout?: string;
    model?: string;
    extramodel?: string[];
    action?: string;
    extraaction?: string[];
};

export type {
    PageModule,
    PageConfig
}