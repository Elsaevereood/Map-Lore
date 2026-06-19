import { Muxer, ArrayBufferTarget } from 'mp4-muxer';

export interface ExportOptions {
  canvas: HTMLCanvasElement;
  duration: number;
  fps: number;
  width: number;
  height: number;
  onProgress: (frame: number, total: number) => void;
  renderFrame: (time: number) => Promise<void>;
}

export const RESOLUTIONS = {
  '720p': { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [720, 720], '4:5': [576, 720] },
  '1080p': { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080], '4:5': [864, 1080] },
  '4k': { '16:9': [3840, 2160], '9:16': [2160, 3840], '1:1': [2160, 2160], '4:5': [1728, 2160] },
};

export async function exportToMP4(options: ExportOptions): Promise<Blob> {
  const { canvas, duration, fps, width, height, onProgress, renderFrame } = options;
  const totalFrames = duration * fps;
  
  if (!window.VideoEncoder) {
    throw new Error('WebCodecs VideoEncoder is not supported in this browser.');
  }

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width, height },
    fastStart: 'in-memory',
  });

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta as any),
    error: (e) => console.error('Encoder error:', e),
  });

  const config = {
    codec: 'avc1.42001E',
    width,
    height,
    bitrate: 5_000_000,
    framerate: fps,
  };

  const support = await VideoEncoder.isConfigSupported(config);
  if (!support.supported) {
    throw new Error('VideoEncoder configuration not supported');
  }

  videoEncoder.configure(config);

  for (let i = 0; i < totalFrames; i++) {
    const time = i / fps;
    const timestamp = time * 1_000_000;
    
    await renderFrame(time);
    
    // Create an offscreen canvas or temporary canvas if size differs, 
    // but for MapLibre we assume the map canvas is resized to export size beforehand
    
    const frame = new VideoFrame(canvas, {
      timestamp,
      duration: 1_000_000 / fps,
    });
    
    const isKeyFrame = i % (fps * 2) === 0;
    videoEncoder.encode(frame, { keyFrame: isKeyFrame });
    frame.close();

    onProgress(i + 1, totalFrames);
  }

  await videoEncoder.flush();
  muxer.finalize();

  return new Blob([(muxer.target as ArrayBufferTarget).buffer], { type: 'video/mp4' });
}

export async function exportToPNG(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas to Blob failed'));
    }, 'image/png');
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
