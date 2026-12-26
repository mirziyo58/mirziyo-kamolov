import * as THREE from 'three';

/**
 * Generates crisp, clean, handsome stylized 3D character face textures
 * (open eyes + natural blink) on a transparent canvas so features blend
 * seamlessly onto the smooth head surface with zero puffy/lumpy geometry.
 */
export function createCharacterFaceTexture(options: {
  blink: boolean;
  smile?: boolean;
  happyClosed?: boolean;
  anisotropy?: number;
}): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;

    // 1. Soft warm cheek blush matched to golden-tan skin
    const drawCheek = (x: number, y: number) => {
      const grad = ctx.createRadialGradient(x, y, 6, x, y, 58);
      grad.addColorStop(0, options.happyClosed ? 'rgba(220, 118, 96, 0.34)' : 'rgba(210, 118, 96, 0.24)');
      grad.addColorStop(1, 'rgba(210, 118, 96, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 58, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCheek(cx - 102, 294);
    drawCheek(cx + 102, 294);

    // 2. Confident, defined dark eyebrows matching Mirziyo's portrait
    const drawBrow = (side: -1 | 1) => {
      ctx.save();
      ctx.translate(cx + side * 78, 174);
      ctx.scale(side, 1);
      ctx.fillStyle = '#141114';
      ctx.beginPath();
      ctx.moveTo(-48, 8);
      ctx.quadraticCurveTo(-8, -12, 46, -2);
      ctx.quadraticCurveTo(52, 1, 47, 9);
      ctx.quadraticCurveTo(-6, 1, -42, 16);
      ctx.quadraticCurveTo(-50, 15, -48, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawBrow(-1);
    drawBrow(1);

    // 3. Expressive anime-stylized dark espresso eyes
    const drawEye = (side: -1 | 1) => {
      const ex = cx + side * 76;
      const ey = 232;

      ctx.save();
      ctx.translate(ex, ey);

      if (options.happyClosed) {
        // Cozy curved smiling eyes while sipping coffee
        ctx.strokeStyle = '#151215';
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-36, 8);
        ctx.quadraticCurveTo(0, -14, 36, 8);
        ctx.stroke();
        ctx.restore();
        return;
      }

      if (options.blink) {
        // Smooth closed-lid blink arc with subtle lash taper
        ctx.strokeStyle = '#151215';
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-36, 4);
        ctx.quadraticCurveTo(0, 16, 36, 4);
        ctx.stroke();

        // Soft crease above lid
        ctx.strokeStyle = 'rgba(120, 72, 54, 0.3)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-30, -8);
        ctx.quadraticCurveTo(0, -14, 30, -8);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Soft upper eyelid crease shadow
      ctx.strokeStyle = 'rgba(128, 78, 60, 0.28)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-34, -22);
      ctx.quadraticCurveTo(0, -32, 34, -20);
      ctx.stroke();

      // Almond sclera clip path
      const traceEyeShape = () => {
        ctx.beginPath();
        ctx.moveTo(-36, 2);
        ctx.quadraticCurveTo(-18, -22, 4, -20);
        ctx.quadraticCurveTo(24, -18, 36, 2);
        ctx.quadraticCurveTo(18, 17, 0, 17);
        ctx.quadraticCurveTo(-20, 17, -36, 2);
        ctx.closePath();
      };

      // Clean white sclera with subtle top shadow
      traceEyeShape();
      const scleraGrad = ctx.createLinearGradient(0, -22, 0, 18);
      scleraGrad.addColorStop(0, '#DCE1EC');
      scleraGrad.addColorStop(0.32, '#FAFBFF');
      scleraGrad.addColorStop(1, '#F2F4FA');
      ctx.fillStyle = scleraGrad;
      ctx.fill();

      // Clip iris & pupil inside almond shape
      ctx.save();
      traceEyeShape();
      ctx.clip();

      // Rich dark espresso-brown iris gradient
      const irisX = side * -2;
      const irisY = -2;
      const irisGrad = ctx.createRadialGradient(irisX, irisY + 6, 3, irisX, irisY, 22);
      irisGrad.addColorStop(0, '#593A2B');
      irisGrad.addColorStop(0.55, '#2A1A14');
      irisGrad.addColorStop(1, '#100C0D');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(irisX, irisY, 21, 0, Math.PI * 2);
      ctx.fill();

      // Crisp dark pupil
      ctx.fillStyle = '#07070A';
      ctx.beginPath();
      ctx.arc(irisX, irisY, 10, 0, Math.PI * 2);
      ctx.fill();

      // Crisp primary & secondary specular catchlights (brings face alive!)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      ctx.arc(irisX - 7, irisY - 7, 4.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.arc(irisX + 6, irisY + 6, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Clean sharp upper lash line (handsome masculine taper)
      ctx.strokeStyle = '#151218';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-37, 2);
      ctx.quadraticCurveTo(-18, -23, 4, -21);
      ctx.quadraticCurveTo(24, -19, 37, 2);
      ctx.stroke();

      // Subtle soft lower lid line
      ctx.strokeStyle = 'rgba(92, 58, 48, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-24, 13);
      ctx.quadraticCurveTo(0, 19, 24, 13);
      ctx.stroke();

      ctx.restore();
    };
    drawEye(-1);
    drawEye(1);

    // 4. Subtle clean sculpted-look nose shading (no bulbous sphere!)
    const noseGrad = ctx.createRadialGradient(cx, 286, 2, cx, 286, 24);
    noseGrad.addColorStop(0, 'rgba(255, 236, 224, 0.28)');
    noseGrad.addColorStop(1, 'rgba(255, 236, 224, 0)');
    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.ellipse(cx, 272, 16, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft shadow right under nose tip
    ctx.strokeStyle = 'rgba(138, 86, 68, 0.42)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 18, 300);
    ctx.quadraticCurveTo(cx, 309, cx + 18, 300);
    ctx.stroke();

    // Subtle tiny nostril dots
    ctx.fillStyle = 'rgba(110, 66, 52, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx - 11, 298, 4.5, 2.8, -0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + 11, 298, 4.5, 2.8, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // 5. Clean, handsome, natural calm mouth / slight confident smile
    const my = 362;
    const smileLift = options.smile ? 12 : 6;
    const mouthW = options.smile ? 54 : 44;

    // Soft upper lip tint (very subtle & flat — zero botox!)
    ctx.fillStyle = 'rgba(182, 108, 98, 0.32)';
    ctx.beginPath();
    ctx.moveTo(cx - mouthW, my);
    ctx.quadraticCurveTo(cx - mouthW * 0.4, my - 10, cx, my - 6);
    ctx.quadraticCurveTo(cx + mouthW * 0.4, my - 10, cx + mouthW, my);
    ctx.quadraticCurveTo(cx, my + smileLift, cx - mouthW, my);
    ctx.closePath();
    ctx.fill();

    // Subtle soft lower lip tint
    ctx.fillStyle = 'rgba(188, 114, 104, 0.24)';
    ctx.beginPath();
    ctx.moveTo(cx - mouthW * 0.65, my + smileLift * 0.72);
    ctx.quadraticCurveTo(cx, my + smileLift + 15, cx + mouthW * 0.65, my + smileLift * 0.72);
    ctx.quadraticCurveTo(cx, my + smileLift + 4, cx - mouthW * 0.65, my + smileLift * 0.72);
    ctx.closePath();
    ctx.fill();

    // Crisp confident mouth line
    ctx.strokeStyle = 'rgba(116, 60, 52, 0.82)';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - mouthW, my - 1);
    ctx.quadraticCurveTo(cx, my + smileLift * 1.45, cx + mouthW, my - 1);
    ctx.stroke();

    // Tiny soft lower chin shadow for natural depth
    ctx.strokeStyle = 'rgba(130, 82, 66, 0.18)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 18, my + smileLift + 22);
    ctx.quadraticCurveTo(cx, my + smileLift + 26, cx + 18, my + smileLift + 22);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = options.anisotropy ?? 4;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}
