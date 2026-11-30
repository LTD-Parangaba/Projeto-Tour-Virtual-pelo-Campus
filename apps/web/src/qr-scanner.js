import jsQR from 'jsqr';

/**
 * Extrai a chave de origem (`origem`, `loc` ou código direto) a partir do conteúdo lido de um QR Code.
 *
 * @param {string} conteudoBruto Texto decodificado pelo leitor QR
 * @returns {string} Chave normalizada para consulta no catálogo do campus
 */
export function extrairChaveQR(conteudoBruto) {
  const texto = String(conteudoBruto || '').trim();
  if (!texto || texto.length > 512) {
    return '';
  }

  if (/^(javascript|data|vbscript):/i.test(texto)) {
    return '';
  }

  try {
    if (/^https?:\/\//i.test(texto) || texto.includes('?')) {
      const url = new URL(texto, 'http://localhost/');
      const chave = (
        url.searchParams.get('origem') ||
        url.searchParams.get('loc') ||
        url.searchParams.get('destino') ||
        ''
      ).trim();
      return chave.length <= 160 ? chave : '';
    }
  } catch {
    // Segue tratando como slug ou ID direto
  }

  return /[<>]/.test(texto) ? '' : texto.slice(0, 160);
}

/**
 * Controlador de leitura de QR Code exclusivamente pela câmera do dispositivo.
 * Usa `BarcodeDetector` nativo quando disponível e faz fallback automático para `jsQR`
 * (compatível com iOS Safari, Android Chrome, Firefox e Desktop).
 *
 * @param {object} opcoes
 * @param {HTMLVideoElement|null} opcoes.videoEl Elemento `<video>` do visor
 * @param {(codigo: string) => boolean} opcoes.onCodigoLido Callback chamado ao decodificar (retorne true para parar)
 * @param {(mensagem: string, ehErro?: boolean) => void} [opcoes.onStatus] Atualiza status na UI
 * @returns {{ iniciar: () => Promise<void>, parar: () => void }}
 */
export function criarLeitorQRCamera({ videoEl, onCodigoLido, onStatus }) {
  let mediaStream = null;
  let rafId = null;
  let ativo = false;
  let ultimoTimestampScan = 0;

  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  const ctx = canvas ? canvas.getContext('2d', { willReadFrequently: true }) : null;

  const detectorNativo =
    typeof window !== 'undefined' && typeof window.BarcodeDetector === 'function'
      ? new window.BarcodeDetector({ formats: ['qr_code'] })
      : null;

  function parar() {
    ativo = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      mediaStream = null;
    }
    if (videoEl) {
      videoEl.srcObject = null;
    }
  }

  async function analisarQuadro(timestamp) {
    if (!ativo || !videoEl) {
      return;
    }

    if (timestamp - ultimoTimestampScan >= 160 && videoEl.readyState >= 2) {
      ultimoTimestampScan = timestamp;
      let valorDecodificado = '';

      try {
        if (detectorNativo) {
          const codigos = await detectorNativo.detect(videoEl);
          if (codigos && codigos.length > 0 && codigos[0].rawValue) {
            valorDecodificado = codigos[0].rawValue;
          }
        }
      } catch {
        // Fallback para jsQR abaixo caso BarcodeDetector falhe neste browser
      }

      if (
        !valorDecodificado &&
        canvas &&
        ctx &&
        videoEl.videoWidth > 0 &&
        videoEl.videoHeight > 0
      ) {
        canvas.width = videoEl.videoWidth;
        canvas.height = videoEl.videoHeight;
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const qr = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        if (qr && qr.data) {
          valorDecodificado = qr.data;
        }
      }

      if (valorDecodificado && onCodigoLido) {
        const encerrar = onCodigoLido(valorDecodificado);
        if (encerrar) {
          parar();
          return;
        }
      }
    }

    if (ativo) {
      rafId = requestAnimationFrame(analisarQuadro);
    }
  }

  async function iniciar() {
    parar();

    if (
      !videoEl ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      onStatus?.(
        'Câmera indisponível neste navegador ou contexto sem HTTPS. Abra em um dispositivo com câmera liberada.',
        true
      );
      return;
    }

    onStatus?.('Iniciando câmera…', false);

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      videoEl.srcObject = mediaStream;
      await videoEl.play();
      ativo = true;
      onStatus?.('Aponte a câmera para o QR Code da placa do campus.', false);
      rafId = requestAnimationFrame(analisarQuadro);
    } catch (erro) {
      parar();
      const negada = erro?.name === 'NotAllowedError' || erro?.name === 'PermissionDeniedError';
      onStatus?.(
        negada
          ? 'Permissão de câmera negada. Autorize o acesso à câmera nas configurações do navegador.'
          : 'Não foi possível acessar a câmera deste dispositivo.',
        true
      );
    }
  }

  return { iniciar, parar };
}
