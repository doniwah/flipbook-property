import { useState, useCallback, useRef, useEffect } from "react";

interface ZoomPanState {
  zoom: number;
  panX: number;
  panY: number;
}

interface UseZoomPanReturn {
  zoom: number;
  panX: number;
  panY: number;
  isDragging: boolean;
  handleWheel: (e: WheelEvent) => void;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: MouseEvent) => void;
  handleMouseUp: () => void;
  resetZoomPan: () => void;
  setZoom: (zoom: number) => void;
}

export const useZoomPan = (
  containerRef: React.RefObject<HTMLElement>,
  minZoom: number = 0.5,
  maxZoom: number = 3
): UseZoomPanReturn => {
  const [state, setState] = useState<ZoomPanState>({
    zoom: 1,
    panX: 0,
    panY: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });

  // Mouse wheel zoom
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (!containerRef.current) return;

      e.preventDefault();

      const delta = -e.deltaY * 0.001;
      setState((prev) => {
        const newZoom = Math.min(Math.max(prev.zoom + delta, minZoom), maxZoom);

        // Calculate zoom center point
        const rect = containerRef.current!.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Adjust pan to zoom towards cursor
        const zoomRatio = newZoom / prev.zoom;
        const newPanX = x - (x - prev.panX) * zoomRatio;
        const newPanY = y - (y - prev.panY) * zoomRatio;

        return {
          zoom: newZoom,
          panX: newPanX,
          panY: newPanY,
        };
      });
    },
    [containerRef, minZoom, maxZoom]
  );

  // Mouse drag to pan
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only start dragging if zoomed in
    if (state.zoom <= 1) return;

    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { x: state.panX, y: state.panY };
  }, [state.zoom, state.panX, state.panY]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      const deltaX = e.clientX - dragStartRef.current.x;
      const deltaY = e.clientY - dragStartRef.current.y;

      setState((prev) => ({
        ...prev,
        panX: panStartRef.current.x + deltaX,
        panY: panStartRef.current.y + deltaY,
      }));
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Reset zoom and pan
  const resetZoomPan = useCallback(() => {
    setState({ zoom: 1, panX: 0, panY: 0 });
  }, []);

  // Set zoom programmatically
  const setZoom = useCallback(
    (newZoom: number) => {
      setState((prev) => ({
        ...prev,
        zoom: Math.min(Math.max(newZoom, minZoom), maxZoom),
      }));
    },
    [minZoom, maxZoom]
  );

  // Add wheel event listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      container.removeEventListener("wheel", handleWheel);
    };
  }, [containerRef, handleWheel]);

  // Add mouse move and up listeners when dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);

      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  return {
    zoom: state.zoom,
    panX: state.panX,
    panY: state.panY,
    isDragging,
    handleWheel,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    resetZoomPan,
    setZoom,
  };
};

export default useZoomPan;
