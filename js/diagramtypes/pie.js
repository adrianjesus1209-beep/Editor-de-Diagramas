/* ==========================================
   DIAGRAM TYPE: PIE CHART (DIAGRAMA CIRCULAR)
   ========================================== */

export const PieType = {
  name: 'Diagrama Circular',
  type: 'pie',
  getTools() {
    return [
      { id: 'pie_center', label: 'Centro / Total', type: 'circle', fill: '#6366f1' },
      { id: 'pie_sector', label: 'Sector / Categoría', type: 'attribute', fill: '#14b8a6' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'p_center', type: 'circle', text: 'Total 100%', x: 260, y: 180, width: 140, height: 60, fill: '#6366f1' },
        { id: 'p1', type: 'attribute', text: 'Ventas (40%)', x: 80, y: 80, width: 140, height: 50, fill: '#14b8a6' },
        { id: 'p2', type: 'attribute', text: 'Marketing (30%)', x: 440, y: 80, width: 150, height: 50, fill: '#f59e0b' },
        { id: 'p3', type: 'attribute', text: 'I+D (20%)', x: 80, y: 280, width: 140, height: 50, fill: '#0ea5e9' },
        { id: 'p4', type: 'attribute', text: 'Soporte (10%)', x: 440, y: 280, width: 140, height: 50, fill: '#f43f5e' }
      ],
      connectors: [
        { id: 'pc1', from: 'p_center', to: 'p1', label: '40%' },
        { id: 'pc2', from: 'p_center', to: 'p2', label: '30%' },
        { id: 'pc3', from: 'p_center', to: 'p3', label: '20%' },
        { id: 'pc4', from: 'p_center', to: 'p4', label: '10%' }
      ]
    };
  }
};
