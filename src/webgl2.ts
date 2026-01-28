import { CONFIG } from './main';

export function initWebGL2(container: HTMLElement) {
    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl2');
    if (!gl) return () => { };

    const vsSource = `#version 300 es
    in vec3 a_pos;
    in vec3 a_col;
    out vec3 v_col;
    void main() {
      v_col = a_col;
      gl_Position = vec4(a_pos, 1.0);
    }
  `;

    const fsSource = `#version 300 es
    precision highp float;
    in vec3 v_col;
    out vec4 outColor;
    void main() {
      outColor = vec4(v_col, 1.0);
    }
  `;

    const createShader = (type: number, src: string) => {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        return shader;
    };

    const vertShader = createShader(gl.VERTEX_SHADER, vsSource);
    const fragShader = createShader(gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram()!;

    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    const colLoc = gl.getAttribLocation(program, 'a_col');

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const pBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(CONFIG.vertices), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

    const cBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(CONFIG.colors), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(colLoc);
    gl.vertexAttribPointer(colLoc, 3, gl.FLOAT, false, 0, 0);

    const render = () => {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);

        gl.clearColor(CONFIG.bgColor[0], CONFIG.bgColor[1], CONFIG.bgColor[2], CONFIG.bgColor[3]);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    render();
    window.addEventListener('resize', render);

    return () => {
        window.removeEventListener('resize', render);
        gl.deleteProgram(program);
        gl.deleteVertexArray(vao);
        canvas.remove();
    };
}