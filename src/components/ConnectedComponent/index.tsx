import {
    useAppDispatch,
    useAppAction,
    useAppActions,
    useAppState,
    useAppStates
} from '@';
import type { ConnectedProps, ConnectedInjectProps } from "@/types";

const ConnectedComponent = (props: ConnectedProps) => {
    const { component: Component, config = {}, title } = props;

    const {
        model = '',
        extramodel = [],
        action = '',
        extraaction = []
    } = config;

    const injected: ConnectedInjectProps = {
        dispatch: useAppDispatch(),
        model: useAppState(model),
        extramodel: useAppStates(extramodel),
        action: useAppAction(action),
        extraaction: useAppActions(extraaction),
    };

    if (title) {
        window.document.title = title;
    }

    return <Component {...injected} />;
};

const withLayoutConnected = (props: ConnectedProps
) => {
    return () => (<ConnectedComponent
        {...props}
    />)
}

const withConnected = (
    props: ConnectedProps
) => {
    return () => <ConnectedComponent
        {...props}
    />;
};

export {
    ConnectedComponent,
    withLayoutConnected,
    withConnected,
}