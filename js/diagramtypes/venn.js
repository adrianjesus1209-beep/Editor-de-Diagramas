/* ==========================================
   DIAGRAM TYPE: VENN DIAGRAM (DIAGRAMA DE VENN)
   ========================================== */

export const VennType = {
  name: 'Diagrama de Venn',
  type: 'venn',
  getTools() {
    return [
      { id: 'venn_set1', label: 'Conjunto A', type: 'attribute', fill: '#6366f1' },
      { id: 'venn_set2', label: 'Conjunto B', type: 'attribute', fill: '#14b8a6' },
      { id: 'venn_inter', label: 'Intersección', type: 'decision', fill: '#f59e0b' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'v1', type: 'attribute', text: 'Conjunto A: Móvil', x: 100, y: 120, width: 170, height: 70, fill: '#6366f1' },
        { id: 'v2', type: 'attribute', text: 'Conjunto B: PC', x: 380, y: 120, width: 170, height: 70, fill: '#14b8a6' },
        { id: 'v3', type: 'decision', text: 'Intersección: App Web', x: 240, y: 240, width: 180, height: 70, fill: '#f59e0b' }
      ],
      connectors: [
        { id: 'vc1', from: 'v1', to: 'v3', label: 'Solapamiento' },
        { id: 'vc2', from: 'v2', to: 'v3', label: 'Solapamiento' }
      ]
    };
  }
};
