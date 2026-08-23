/* ==========================================
   DIAGRAM TYPE: LINE CHART (GRÁFICO LINEAL)
   ========================================== */

export const LineType = {
  name: 'Gráfico Lineal',
  type: 'line',
  getTools() {
    return [
      { id: 'line_start', label: 'Punto Origen', type: 'circle', fill: '#6366f1' },
      { id: 'line_point', label: 'Punto de Serie', type: 'attribute', fill: '#14b8a6' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'lp1', type: 'circle', text: 'Punto 1: (0, 20)', x: 80, y: 180, width: 130, height: 45, fill: '#6366f1' },
        { id: 'lp2', type: 'attribute', text: 'Punto 2: (1, 45)', x: 250, y: 100, width: 130, height: 45, fill: '#14b8a6' },
        { id: 'lp3', type: 'attribute', text: 'Punto 3: (2, 75)', x: 420, y: 60, width: 130, height: 45, fill: '#f59e0b' }
      ],
      connectors: [
        { id: 'lc1', from: 'lp1', to: 'lp2', label: 'Tendencia (+25)' },
        { id: 'lc2', from: 'lp2', to: 'lp3', label: 'Tendencia (+30)' }
      ]
    };
  }
};
