import React, { useRef, useEffect, useCallback } from 'react';
import { CameraShutterIcon } from './icons';

interface CameraViewProps {
  onCapture: (imageBase64: string) => void;
  onCameraError: (error: string) => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onCapture, onCameraError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      let message = "Could not access the camera. Please ensure you have granted permission in your browser settings.";
      if (err instanceof Error && err.name === 'NotAllowedError') {
        message = "Camera access was denied. You need to grant permission to use this feature.";
      }
      onCameraError(message);
    }
  }, [onCameraError]);
  
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const handleCaptureClick = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      const context = canvas.getContext('2d');
      if (context) {
        // Set canvas dimensions to match video to avoid stretching
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(dataUrl);
        stopCamera();
      }
    }
  };

  return (
    <div className="w-full h-full relative flex flex-col items-center justify-center bg-black">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />
      <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/50 to-transparent">
        <h1 className="text-xl font-bold text-center">Point at an item</h1>
      </div>
      <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/50 to-transparent flex justify-center">
        <button
          onClick={handleCaptureClick}
          className="w-20 h-20 rounded-full bg-white flex items-center justify-center transition-transform duration-200 active:scale-90 focus:outline-none focus:ring-4 focus:ring-blue-500/50"
          aria-label="Capture image"
        >
          <CameraShutterIcon />
        </button>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};
