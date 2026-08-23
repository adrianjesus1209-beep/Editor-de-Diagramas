/* ==========================================
   DIAGRAM TYPE: TREE DIAGRAM (DIAGRAMA DE ÁRBOL)
   ========================================== */

export const TreeType = {
  name: 'Diagrama de Árbol',
  type: 'tree',
  getTools() {
    return [
      { id: 'root', label: 'Nodo Raíz', type: 'process', fill: '#6366f1' },
      { id: 'branch', label: 'Nodo Rama', type: 'process', fill: '#0ea5e9' },
      { id: 'leaf', label: 'Nodo Hoja', type: 'process', fill: '#10b981' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'tr1', type: 'process', text: 'Raíz Principal', x: 260, y: 60, width: 160, height: 50, fill: '#6366f1' },
        { id: 'tr2', type: 'process', text: 'Rama A', x: 120, y: 170, width: 140, height: 50, fill: '#0ea5e9' },
        { id: 'tr3', type: 'process', text: 'Rama B', x: 400, y: 170, width: 140, height: 50, fill: '#0ea5e9' },
        { id: 'tr4', type: 'process', text: 'Hoja A.1', x: 60, y: 280, width: 120, height: 45, fill: '#10b981' },
        { id: 'tr5', type: 'process', text: 'Hoja A.2', x: 200, y: 280, width: 120, height: 45, fill: '#10b981' }
      ],
      connectors: [
        { id: 'tc1', from: 'tr1', to: 'tr2', label: '' },
        { id: 'tc2', from: 'tr1', to: 'tr3', label: '' },
        { id: 'tc3', from: 'tr2', to: 'tr4', label: '' },
        { id: 'tc4', from: 'tr2', to: 'tr5', label: '' }
      ]
    };
  }
};
