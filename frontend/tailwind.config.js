module.exports = {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    theme: {
        extend: {
            boxShadow: {
                glass: '0 10px 40px rgba(15, 23, 42, 0.12)',
            },
            colors: {
                surface: '#111827',
                accent: '#4f46e5',
            },
        },
    },
    plugins: [],
};
