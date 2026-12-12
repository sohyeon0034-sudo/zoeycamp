import * as THREE from 'three';

/**
 * Game-wide toon look (style concept "candy pastel chibi"): sunlight on standard/physical materials is
 * banded into a lit tone and a soft shadow tone with a short smooth edge, instead of a gradual falloff.
 * Done once by patching the shared shader chunk, so every existing material (and the refs animating them)
 * keeps working unchanged. Ambient/hemisphere light stays smooth, which keeps shadows soft and pastel.
 */
let applied = false;
export function applyToonStyle() {
  if (applied) return;
  applied = true;
  const chunk = THREE.ShaderChunk.lights_physical_pars_fragment;
  const from = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\n\tvec3 irradiance = dotNL * directLight.color;';
  if (!chunk.includes(from)) return;
  THREE.ShaderChunk.lights_physical_pars_fragment = chunk.replace(from,
    'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n' +
    '\tfloat toonNL = mix( 0.45, 1.0, smoothstep( 0.1, 0.2, dotNL ) );\n' +
    '\tvec3 irradiance = toonNL * directLight.color;');
  // Candy-pastel base colours: every standard/physical surface (buildings, props, plants) is lifted a
  // little toward white, so dark woods and deep greens read soft and bright like the concept art.
  // The character uses toon/basic materials and keeps its own colours.
  const frag = THREE.ShaderChunk.lights_physical_fragment;
  const line = 'material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );';
  if (frag.includes(line)) {
    THREE.ShaderChunk.lights_physical_fragment = frag.replace(line,
      'material.diffuseColor = mix( diffuseColor.rgb, vec3( 1.0 ), 0.12 ) * ( 1.0 - metalnessFactor );');
  }
}
