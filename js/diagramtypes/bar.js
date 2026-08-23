/* ==========================================
   DIAGRAM TYPE: BAR CHART (DIAGRAMA DE BARRAS)
   ========================================== */

export const BarType = {
  name: 'Diagrama de Barras',
  type: 'bar',
  getTools() {
    return [
      { id: 'bar_axis', label: 'Eje de Comparación', type: 'process', fill: '#6366f1' },
      { id: 'bar_item', label: 'Barra de Categoría', type: 'process', fill: '#14b8a6' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'b_main', type: 'process', text: 'Eje Métricas 2026', x: 240, y: 40, width: 180, height: 50, fill: '#6366f1' },
        { id: 'b1', type: 'process', text: 'Enero: 85 Unidades', x: 80, y: 140, width: 170, height: 50, fill: '#14b8a6' },
        { id: 'b2', type: 'process', text: 'Febrero: 95 Unidades', x: 270, y: 140, width: 170, height: 50, fill: '#0ea5e9' },
        { id: 'b3', type: 'process', text: 'Marzo: 60 Unidades', x: 460, y: 140, width: 170, height: 50, fill: '#f59e0b' }
      ],
      connectors: [
        { id: 'bc1', from: 'b_main', to: 'b1', label: '' },
        { id: 'bc2', from: 'b_main', to: 'b2', label: '' },
        { id: 'bc3', from: 'b_main', to: 'b3', label: '' }
      ]
    };
  }
};
