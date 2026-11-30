// Monkey look upgrade (face, body, tail). Called once with the loaded monkey GLTF (monkey-anim.glb, or monkey.glb
// as a fallback) before the Monkey is created. Owned by the monkey-look work; keep the rig and animation clips intact.
// gltf: { scene, animations }; ctx: { M (game materials), renderer, quality }
//
// The model is one vertex-coloured mesh with no textures, which read as smooth plastic. This gives it a fur finish
// instead: a fine, directional grain in the shading (so the coat catches light hair by hair), a soft velvet sheen at the
// silhouette, and slightly deeper colour in the fur so the face, fez and waistcoat separate clearly.
import { Color, MeshStandardMaterial } from 'three';

const FUR = /* glsl */ `
float furHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float furNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(furHash(i), furHash(i + vec3(1, 0, 0)), f.x), mix(furHash(i + vec3(0, 1, 0)), furHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(furHash(i + vec3(0, 0, 1)), furHash(i + vec3(1, 0, 1)), f.x), mix(furHash(i + vec3(0, 1, 1)), furHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

export function upgradeMonkey(gltf, ctx) {
  const low = ctx?.quality === 'low';
  gltf.scene.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const old = o.material;
    // (MeshPhysicalMaterial's built-in sheen turns this mesh's pixels to NaN in the bloom pass and blacks out the
    // frame, so the velvet edge is done by hand below.)
    const m = new MeshStandardMaterial({ vertexColors: true, color: new Color(1, 1, 1), roughness: 0.82, metalness: 0 });
    m.name = old.name || 'Monkey';
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFurP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFurP = position;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFurP;' + FUR)
        // deepen the fur colour a touch and break it into strands
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float furA = furNoise(vFurP * vec3(190.0, 70.0, 190.0));
          float furB = furNoise(vFurP * vec3(420.0, 150.0, 420.0));
          float furG = furA * 0.6 + furB * 0.4;
          // (the model's vertex colours dip a hair below zero in places; pow() of those is NaN, which bloom smears over the frame)
          diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(1.12)) * (0.86 + 0.26 * furG);`,
        )
        // tilt the shading normal with the grain so light picks out the coat
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          vec3 furT = vec3(furNoise(vFurP * 260.0 + 3.1) - 0.5, furNoise(vFurP * 260.0 + 7.7) - 0.5, furNoise(vFurP * 260.0 + 1.3) - 0.5);
          normal = normalize(normal + furT * 0.42);`,
        )
        // velvet edge: short fur catches light along the silhouette
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float furRim = pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0); // clamp: pow() of a hair below 0 is NaN
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.86, 0.72) * furRim * ${low ? '0.18' : '0.3'};`,
        );
    };
    m.customProgramCacheKey = () => 'monkey-fur';
    o.material = m;
    old.dispose?.();
  });
  return gltf;
}
