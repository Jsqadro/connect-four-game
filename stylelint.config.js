export default {
    extends: ['stylelint-config-standard'],
    rules: {
        'selector-class-pattern': [
            '^(?:[a-z][a-z0-9]*(-[a-z0-9]+)*(?:__[a-z][a-z0-9]*(-[a-z0-9]+)*(?:--[a-z][a-z0-9]*(-[a-z0-9]+)*)?|--[a-z][a-z0-9]*(-[a-z0-9]+)*)?)$',
            {
                message:
                    'Именование классов должно соответствовать BEM методологии: block, block__element, block--modifier, block__element--modifier',
            },
        ],

        'property-no-vendor-prefix': [
            true,
            {
                ignoreProperties: ['appearance'],
            },
        ],

        'declaration-property-value-no-unknown': [
            true,
            {
                ignoreProperties: {
                    'mask-composite': ['source-over'],
                },
            },
        ],
    },
    ignoreFiles: ['**/node_modules/**', '**/dist/**', '**/coverage/**', '**/*.config.js', 'src/index.css'],
};
