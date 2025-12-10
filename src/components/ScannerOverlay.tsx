import { cn } from "@/lib/utils";

interface ScannerOverlayProps {
  isScanning?: boolean;
}

export function ScannerOverlay({ isScanning = true }: ScannerOverlayProps) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Corner brackets */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-64 h-64">
          {/* Top Left */}
          <div className="absolute top-0 left-0 w-12 h-12 border-l-4 border-t-4 border-primary rounded-tl-xl" />
          {/* Top Right */}
          <div className="absolute top-0 right-0 w-12 h-12 border-r-4 border-t-4 border-primary rounded-tr-xl" />
          {/* Bottom Left */}
          <div className="absolute bottom-0 left-0 w-12 h-12 border-l-4 border-b-4 border-primary rounded-bl-xl" />
          {/* Bottom Right */}
          <div className="absolute bottom-0 right-0 w-12 h-12 border-r-4 border-b-4 border-primary rounded-br-xl" />

          {/* Scanning line */}
          {isScanning && (
            <div
              className={cn(
                "absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent",
                "animate-[scan_2s_ease-in-out_infinite]"
              )}
              style={{
                animation: "scan 2s ease-in-out infinite",
              }}
            />
          )}
        </div>
      </div>

      {/* Darkened corners */}
      <div className="absolute inset-0 bg-background/60" style={{
        maskImage: `radial-gradient(ellipse 140px 140px at center, transparent 50%, black 50%)`,
        WebkitMaskImage: `radial-gradient(ellipse 140px 140px at center, transparent 50%, black 50%)`,
      }} />

      <style>{`
        @keyframes scan {
          0%, 100% {
            top: 10%;
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          50% {
            top: 90%;
            opacity: 1;
          }
          90% {
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
