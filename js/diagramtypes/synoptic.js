/* ==========================================
   DIAGRAM TYPE: SYNOPTIC DIAGRAM (DIAGRAMA SINÓPTICO)
   ========================================== */

export const SynopticType = {
  name: 'Diagrama Sinóptico',
  type: 'synoptic',
  getTools() {
    return [
      { id: 'syn_main', label: 'Idea Principal', type: 'process', fill: '#6366f1' },
      { id: 'syn_sub', label: 'Idea Secundaria', type: 'process', fill: '#14b8a6' },
      { id: 'syn_detail', label: 'Detalle / Concepto', type: 'attribute', fill: '#0ea5e9' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 's1', type: 'process', text: 'Tema: Computación', x: 60, y: 150, width: 180, height: 60, fill: '#6366f1' },
        { id: 's2', type: 'process', text: 'Hardware', x: 290, y: 80, width: 150, height: 50, fill: '#14b8a6' },
        { id: 's3', type: 'process', text: 'Software', x: 290, y: 220, width: 150, height: 50, fill: '#14b8a6' },
        { id: 's4', type: 'attribute', text: 'CPU & RAM', x: 480, y: 80, width: 140, height: 45, fill: '#0ea5e9' },
        { id: 's5', type: 'attribute', text: 'Sistema Operativo', x: 480, y: 220, width: 150, height: 45, fill: '#0ea5e9' }
      ],
      connectors: [
        { id: 'sc1', from: 's1', to: 's2', label: '{' },
        { id: 'sc2', from: 's1', to: 's3', label: '{' },
        { id: 'sc3', from: 's2', to: 's4', label: '{' },
        { id: 'sc4', from: 's3', to: 's5', label: '{' }
      ]
    };
  }
};
