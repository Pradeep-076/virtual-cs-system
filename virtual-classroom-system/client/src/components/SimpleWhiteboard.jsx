import React, { useRef, useEffect, useState } from 'react';
import { Pen, Eraser, Trash2, Download } from 'lucide-react';

const SimpleWhiteboard = ({ socket, classId, isTeacher }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(2);
  const [lastPosition, setLastPosition] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Set white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Socket events for real-time collaboration
    if (socket) {
      socket.on('whiteboard-draw', (data) => {
        drawOnCanvas(ctx, data);
      });

      socket.on('whiteboard-clear', () => {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });
    }

    return () => {
      if (socket) {
        socket.off('whiteboard-draw');
        socket.off('whiteboard-clear');
      }
    };
  }, [socket]);

  const drawOnCanvas = (ctx, data) => {
    ctx.beginPath();
    ctx.lineWidth = data.lineWidth;
    ctx.strokeStyle = data.color;
    ctx.lineCap = 'round';
    
    if (data.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.moveTo(data.startX, data.startY);
    ctx.lineTo(data.endX, data.endY);
    ctx.stroke();
  };

  const startDrawing = (e) => {
    if (!isTeacher) return;
    
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setLastPosition({ x, y });

    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing || !isTeacher) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (lastPosition) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = currentColor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'source-over';

      ctx.beginPath();
      ctx.moveTo(lastPosition.x, lastPosition.y);
      ctx.lineTo(x, y);
      ctx.stroke();

      const drawData = {
        tool: 'pen',
        startX: lastPosition.x,
        startY: lastPosition.y,
        endX: x,
        endY: y,
        color: currentColor,
        lineWidth: lineWidth
      };

      // Emit to socket for real-time collaboration
      if (socket) {
        socket.emit('whiteboard-draw', drawData);
      }
    }

    setLastPosition({ x, y });
  };

  const stopDrawing = (e) => {
    if (!isDrawing || !isTeacher) return;

    setIsDrawing(false);
    setLastPosition(null);
  };

  const clearWhiteboard = () => {
    if (!isTeacher) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (socket) {
      socket.emit('whiteboard-clear');
    }
  };

  const downloadWhiteboard = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `whiteboard-${classId}-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF'];

  return (
    <div className="bg-gray-800 rounded-xl shadow-2xl h-[600px] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Pen className="h-5 w-5 text-blue-400" />
          <h3 className="text-white font-semibold">Whiteboard</h3>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-3 border-b border-gray-700 bg-gray-750">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Tools */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentColor('#000000')}
              className={`p-2 rounded ${currentColor === '#000000' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              disabled={!isTeacher}
              title="Black Pen"
            >
              <Pen className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentColor('#FF0000')}
              className={`p-2 rounded ${currentColor === '#FF0000' ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              disabled={!isTeacher}
              title="Red Pen"
            >
              <div className="w-4 h-4 bg-red-500 rounded"></div>
            </button>
            <button
              onClick={() => setCurrentColor('#00FF00')}
              className={`p-2 rounded ${currentColor === '#00FF00' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              disabled={!isTeacher}
              title="Green Pen"
            >
              <div className="w-4 h-4 bg-green-500 rounded"></div>
            </button>
            <button
              onClick={() => setCurrentColor('#0000FF')}
              className={`p-2 rounded ${currentColor === '#0000FF' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              disabled={!isTeacher}
              title="Blue Pen"
            >
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
            </button>
          </div>

          {/* Line Width */}
          <div className="flex items-center gap-1 border-l border-gray-600 pl-2">
            <span className="text-xs text-gray-400">Size:</span>
            <button
              onClick={() => setLineWidth(1)}
              className={`px-2 py-1 text-xs rounded ${lineWidth === 1 ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              disabled={!isTeacher}
            >
              S
            </button>
            <button
              onClick={() => setLineWidth(2)}
              className={`px-2 py-1 text-xs rounded ${lineWidth === 2 ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              disabled={!isTeacher}
            >
              M
            </button>
            <button
              onClick={() => setLineWidth(4)}
              className={`px-2 py-1 text-xs rounded ${lineWidth === 4 ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              disabled={!isTeacher}
            >
              L
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 border-l border-gray-600 pl-2 ml-auto">
            <button
              onClick={clearWhiteboard}
              className="p-2 bg-red-600 text-white rounded hover:bg-red-700"
              disabled={!isTeacher}
              title="Clear Board"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={downloadWhiteboard}
              className="p-2 bg-green-600 text-white rounded hover:bg-green-700"
              title="Download"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 p-4 bg-gray-100">
        <canvas
          ref={canvasRef}
          className="w-full h-full bg-white rounded-lg shadow-inner cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
      </div>

      {!isTeacher && (
        <div className="p-2 bg-blue-50 text-center text-xs text-blue-700 border-t border-gray-700">
          Viewing mode - Only teacher can write on the board
        </div>
      )}
    </div>
  );
};

export default SimpleWhiteboard;
