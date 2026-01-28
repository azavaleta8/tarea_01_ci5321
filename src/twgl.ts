import { CONFIG } from './main';
import * as twgl from 'twgl.js';

export function initTWGL(container: HTMLElement) {
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl2');
    if (!gl) return () => { };

    const vs = `#version 300 es
    in vec3 position;
    in vec3 color;
    out vec3 v_color;
    void main() {
      v_color = color;
      gl_Position = vec4(position, 1.0);
    }
  `;

    const fs = `#version 300 es
    precision highp float;
    in vec3 v_color;
    out vec4 outColor;
    void main() {
      outColor = vec4(v_color, 1.0);
    }
  `;

    const programInfo = twgl.createProgramInfo(gl, [vs, fs]);

    const arrays = {
        position: { numComponents: 3, data: CONFIG.vertices },
        color: { numComponents: 3, data: CONFIG.colors },
    };

    const bufferInfo = twgl.createBufferInfoFromArrays(gl, arrays);
    const vao = twgl.createVAOFromBufferInfo(gl, programInfo, bufferInfo);

    const draw = () => {
        twgl.resizeCanvasToDisplaySize(canvas);
        gl.viewport(0, 0, canvas.width, canvas.height);

        gl.clearColor(CONFIG.bgColor[0], CONFIG.bgColor[1], CONFIG.bgColor[2], CONFIG.bgColor[3]);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(programInfo.program);
        gl.bindVertexArray(vao);
        twgl.setBuffersAndAttributes(gl, programInfo, bufferInfo);
        twgl.drawBufferInfo(gl, bufferInfo);
    };

    draw();
    window.addEventListener('resize', draw);

    return () => {
        window.removeEventListener('resize', draw);
        canvas.remove();
    };
}