/*
    Notes:
    Basic registry setup for handling components.
    See core/index.js.
*/

const types = {};

export function register_component(type, factory) {
    types[type] = factory;
}

export function has_component(type) {
    return !!types[type];
}

export function create_component(descriptor) {
    const factory = types[descriptor.type];

    if (!factory) {
        console.warn(`[ui] Unknown component type "${descriptor.type}"`);
        return null;
    }

    return factory(descriptor);
}