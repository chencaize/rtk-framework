type LayoutModule = React.ComponentType | undefined;

type LayoutConfig = {
    name?: string;
    path?: string;
    ignore?: boolean;
    title?: string;
    indexRoute?: string;
};

export type {
    LayoutModule,
    LayoutConfig,
}