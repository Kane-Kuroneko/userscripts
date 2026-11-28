import project from '../package.json';

const versions = { ...project.dependencies, ...project.devDependencies };
const umd = (name: keyof typeof versions, global: string, file: string) => ({
   name, global, file, version: versions[name], url: `https://cdn.jsdelivr.net/npm/${name}@${versions[name]}/${file}`,
});

export const runtimeDependencies = [
   umd('react', 'React', 'umd/react.production.min.js'),
   umd('react-dom', 'ReactDOM', 'umd/react-dom.production.min.js'),
   umd('mobx', 'mobx', 'dist/mobx.umd.production.min.js'),
   umd('reaxes-utils', 'ReaxesUtils', 'umd/index.js'),
   umd('reaxes', 'Reaxes', 'umd/index.js'),
   umd('reaxes-react', 'ReaxesReact', 'umd/index.js'),
];
