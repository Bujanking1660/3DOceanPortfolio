import * as THREE from 'three'

// Shared uniform waktu & intensitas kaustik yang diperbarui satu kali per frame dari Scene.jsx
export const causticUniforms = {
  uCausticTime: { value: 0 },
  uCausticStrength: { value: 1 },
}

// Menyuntikkan kaustik air laut animasi berbasis koordinat dunia ke MeshStandardMaterial apa saja
// sehingga pasir dasar laut, batu scan Poly Haven, dan karang menyatu dengan cahaya yang sama.
export function applyUnderwaterCaustics(material, { instanced = false, scale = 0.095, strength = 1.0 } = {}) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCausticTime = causticUniforms.uCausticTime
    shader.uniforms.uCausticStrength = causticUniforms.uCausticStrength

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vCWorldPos;
        varying vec3 vCWorldNormal;
        `,
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vec4 cPos = vec4(transformed, 1.0);
        vec3 cNorm = objectNormal;
        ${
          instanced
            ? `
        #ifdef USE_INSTANCING
          cPos = instanceMatrix * cPos;
          cNorm = mat3(instanceMatrix) * cNorm;
        #endif
        `
            : ''
        }
        vCWorldPos = (modelMatrix * cPos).xyz;
        vCWorldNormal = normalize(mat3(modelMatrix) * cNorm);
        `,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uCausticTime;
        uniform float uCausticStrength;
        varying vec3 vCWorldPos;
        varying vec3 vCWorldNormal;

        float causticPattern(vec2 uv, float t) {
          vec2 p = mod(uv * 6.2831853, 6.2831853) - 250.0;
          vec2 i = p;
          float c = 1.0;
          float inten = 0.005;
          for (int n = 0; n < 4; n++) {
            float time = t * (1.0 - (3.5 / float(n + 1)));
            i = p + vec2(
              cos(time - i.x) + sin(time + i.y),
              sin(time - i.y) + cos(time + i.x)
            );
            c += 1.0 / length(vec2(
              p.x / (sin(i.x + time) / inten),
              p.y / (cos(i.y + time) / inten)
            ));
          }
          c /= 4.0;
          c = 1.17 - pow(c, 1.4);
          return pow(abs(c), 7.5);
        }
        `,
      )
      .replace(
        '#include <dithering_fragment>',
        /* glsl */ `
        float upDot = clamp(dot(normalize(vCWorldNormal), vec3(0.0, 1.0, 0.0)), 0.0, 1.0);
        float depthAtten = 1.0 - smoothstep(-2.0, -14.0, vCWorldPos.y);
        float radialAtten = 1.0 - smoothstep(10.0, 46.0, length(vCWorldPos.xz - vec2(0.0, -8.0)));
        vec2 cUv = vCWorldPos.xz * ${scale.toFixed(4)};
        float c1 = causticPattern(cUv, uCausticTime * 0.42);
        float c2 = causticPattern(cUv * 1.18 + 0.37, -uCausticTime * 0.34);
        float cVal = clamp((c1 + c2) * 0.58, 0.0, 1.15);
        vec3 causticTint = vec3(0.62, 0.96, 1.0) * cVal * upDot * depthAtten * radialAtten * uCausticStrength * ${strength.toFixed(3)};
        gl_FragColor.rgb += causticTint;
        #include <dithering_fragment>
        `,
      )
  }
  material.customProgramCacheKey = () => `caustics-${instanced ? 1 : 0}-${scale}-${strength}`
  material.needsUpdate = true
}

export function createPlaceholderNormal() {
  return new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1)
}
