type ServiceResult<T = unknown> = {
    success: boolean;
    message?: string;
    data?: T | null;
};

type ServiceModule = {
    [key: string]: (param: unknown) => Promise<ServiceResult>;
};

type ServiceConfig = {
    name?: string;
};

export type {
    ServiceResult,
    ServiceModule,
    ServiceConfig
}