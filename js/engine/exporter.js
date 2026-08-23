/* ==========================================
   EXPORTER (SVG, PNG, JSON IMPORT / EXPORT)
   ========================================== */

export class DiagramExporter {
  static exportJSON(project) {
    const jsonStr = JSON.stringify(project, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.toLowerCase().replace(/\s+/g, '_')}_diagram.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  static importJSON(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const project = JSON.parse(e.target.result);
        if (!project.id || !project.type || !project.data) {
          throw new Error('Formato de proyecto inválido');
        }
        project.id = 'imported_' + Date.now();
        project.createdAt = new Date().toISOString();
        project.updatedAt = new Date().toISOString();
        callback(null, project);
      } catch (err) {
        callback(err);
      }
    };
    reader.readAsText(file);
  }

  static exportSVG(svgElement, filename = 'diagram.svg') {
    const clone = svgElement.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    
    const svgData = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(svgUrl);
  }

  static exportPNG(svgElement, filename = 'diagram.png') {
    const clone = svgElement.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    const svgData = new XMLSerializer().serializeToString(clone);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    const rect = svgElement.getBoundingClientRect();
    const width = Math.max(rect.width, 1200);
    const height = Math.max(rect.height, 800);

    canvas.width = width * 2; // High DPI 2x
    canvas.height = height * 2;
    ctx.scale(2, 2);

    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.fillStyle = '#0f172a'; // Background
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      URL.revokeObjectURL(url);
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = filename.endsWith('.png') ? filename : `${filename}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };

    img.src = url;
  }
}
