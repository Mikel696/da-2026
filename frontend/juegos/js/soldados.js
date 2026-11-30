// 19-JUE · Soldados de cuerpo real: modelos CC0 de MakeHuman armados con MPFB en Blender (cuerpo, piel, uniforme oliva, botas y
// casco M1), con la pose horneada en la malla: sin esqueleto, el navegador solo dibuja triángulos. Créditos y sumas en
// assets/soldados/CREDITOS.json. Se cargan una vez y se plantan como copias que comparten geometría y texturas.
// Sin bandos ni insignias. Licencia: MIT (código propio).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const SOLDADOS = ['soldado-guardia', 'soldado-radio', 'soldado-veterano', 'soldada-guardia'];
const BASE = new URL('../assets/soldados/', import.meta.url).href;

/** avance(promesa) permite que la pantalla de carga cuente cada archivo. Devuelve { plantar(scene, nombre, pos, giro) }. */
export async function cargarSoldados(nombres = SOLDADOS, avance = (p) => p) {
  const gl = new GLTFLoader(), molde = {};
  await Promise.all(nombres.map(async (n) => {
    const g = await avance(gl.loadAsync(`${BASE}${n}.glb`));
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material, fino = /eyebrow|eyelash/.test(m.name);   // cejas y pestañas: recorte, no mezcla (sin problemas de orden)
      m.transparent = false; m.depthWrite = true; m.alphaTest = fino ? 0.5 : 0; m.envMapIntensity = 0.7;
      o.castShadow = !fino && !/low-poly/.test(m.name); o.receiveShadow = true;
    });
    molde[n] = g.scene;
  }));
  return {
    nombres,
    /** Copia del soldado en pos (pies en el suelo), mirando hacia giro (rad, 0 = +z, como el rumbo de la vía). */
    plantar(scene, nombre, pos, giro = 0) { const o = molde[nombre].clone(); o.position.copy(pos); o.rotation.y = giro; scene.add(o); return o; },
  };
}
