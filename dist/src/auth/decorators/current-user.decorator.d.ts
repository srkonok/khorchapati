export interface CurrentUserPayload {
    id: string;
    mobile: string;
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
