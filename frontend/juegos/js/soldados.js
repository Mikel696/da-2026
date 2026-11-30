// 19-JUE · Soldados de cuerpo real y movimiento de persona: cuerpo, piel, uniforme y casco de MakeHuman (CC0) con su esqueleto, y
// movimientos CC0 de la Universal Animation Library de Quaternius pasados a ese esqueleto en Blender (scripts/hornear-soldados).
// Créditos y sumas en assets/soldados/CREDITOS.json. Cada copia comparte geometría y texturas, con su propio esqueleto y su
// mezclador: los movimientos se encadenan con un fundido corto. Los lejanos no se animan ni se dibujan.
// Sin bandos ni insignias. Licencia: MIT (código propio).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

export const SOLDADOS = ['soldado-guardia', 'soldado-radio', 'soldado-veterano', 'soldada-guardia'];
const BASE = new URL('../assets/soldados/', import.meta.url).href, DRACO = new URL('../vendor/three/addons/libs/draco/gltf/', import.meta.url).href;

/** avance(promesa) deja que la pantalla de carga cuente cada archivo. */
export async function cargarSoldados(nombres = SOLDADOS, avance = (p) => p) {
  const gl = new GLTFLoader(), dr = new DRACOLoader(); dr.setDecoderPath(DRACO); gl.setDRACOLoader(dr);
  const molde = {}, vivos = [];
  await Promise.all(nombres.map(async (n) => {
    const g = await avance(gl.loadAsync(`${BASE}${n}.glb`));
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material, fino = /eyebrow|eyelash/.test(m.name);   // cejas y pestañas: recorte, no mezcla
      m.transparent = false; m.depthWrite = true; m.alphaTest = fino ? 0.5 : 0; m.envMapIntensity = 0.7;
      o.castShadow = !fino && !/low-poly/.test(m.name); o.receiveShadow = true; o.frustumCulled = false;   // tendido, la caja de la pose de pie miente
    });
    molde[n] = g;
  }));
  dr.dispose();

  return {
    nombres,
    /** Copia del soldado en pos (pies en el suelo), mirando hacia giro (rad, 0 = +z, como el rumbo de la vía). */
    plantar(scene, nombre, pos, giro = 0) {
      const m = molde[nombre], obj = clone(m.scene); obj.position.copy(pos); obj.rotation.y = giro; scene.add(obj);
      const mixer = new THREE.AnimationMixer(obj);
      const s = {
        obj, mixer, clip: null, accion: null, oculto: false,
        /** Pasa a un movimiento. una: sin repetir (queda en el último cuadro). quieto: congelado en `desde` (0-1 del clip). */
        hacer(clip, { fundido = 0.35, una = false, quieto = false, desde = 0, velocidad = 1 } = {}) {
          if (s.clip === clip && !una && !quieto) { if (s.accion) s.accion.setEffectiveTimeScale(velocidad); return s.accion; }
          const c = THREE.AnimationClip.findByName(m.animations, clip); if (!c) return null;
          const a = mixer.clipAction(c); a.reset(); a.setLoop(una ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = una || quieto;
          a.time = desde * c.duration; a.paused = quieto; a.setEffectiveTimeScale(velocidad); a.setEffectiveWeight(1); a.play();
          if (s.accion && s.accion !== a && fundido > 0) { a.fadeIn(fundido); s.accion.fadeOut(fundido); } else if (s.accion && s.accion !== a) s.accion.stop();
          s.accion = a; s.clip = clip; return a;
        },
        /** true cuando un movimiento de una sola vez llegó al final. */
        termino() { return !!s.accion && s.accion.loop === THREE.LoopOnce && s.accion.time >= s.accion.getClip().duration - 0.02; },
        duracion(clip) { const c = THREE.AnimationClip.findByName(m.animations, clip); return c ? c.duration : 0; },
        /** Gira de a poco hacia el ángulo `giro` (rad). */
        mirar(giro, dt, rapidez = 4) { const d = Math.atan2(Math.sin(giro - obj.rotation.y), Math.cos(giro - obj.rotation.y)); obj.rotation.y += d * Math.min(1, dt * rapidez); return Math.abs(d); },
      };
      vivos.push(s); return s;
    },
    /** Anima y muestra solo lo que está a menos de `lejos` m de la cámara. */
    actualizar(dt, cam, lejos = 160) {
      const l2 = lejos * lejos;
      for (const s of vivos) {
        const cerca = !cam || s.obj.position.distanceToSquared(cam) < l2;
        s.obj.visible = !s.oculto && cerca;
        if (s.obj.visible) s.mixer.update(dt);
      }
    },
  };
}
