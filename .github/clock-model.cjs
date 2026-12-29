// Build only the published display mesh and Three.js subset. No device files.
const fs=require('node:fs');
const [,,demo]=process.argv;
const html=fs.readFileSync(demo,'utf8');
const geometry=JSON.parse(html.match(/<script type="application\/json" id="model">([\s\S]*?)<\/script>/)[1]);
const license=fs.readFileSync(require.resolve('three').replace(/build[\\/]three\.cjs$/,'LICENSE'),'utf8').trim();
require('esbuild').buildSync({
 stdin:{contents:`export {Scene,OrthographicCamera,WebGLRenderer,BufferGeometry,BufferAttribute,MeshStandardMaterial,DoubleSide,Mesh,HemisphereLight,DirectionalLight,Raycaster,MathUtils} from 'three';`,resolveDir:process.cwd()},
 nodePaths:require.resolve.paths('three'),
 bundle:true,minify:true,supported:{'template-literal':false},format:'esm',legalComments:'none',
 banner:{js:'/*!\n'+license+'\n*/'},
 footer:{js:'export const data='+JSON.stringify(geometry)+';'},
 outfile:'assets/clock-c3/scene.js'
});
