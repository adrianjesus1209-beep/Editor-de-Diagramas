/* ==========================================
   DIAGRAM TYPE: FLOWCHART (DIAGRAMA DE FLUJO)
   ========================================== */

export const FlowchartType = {
  name: 'Diagrama de Flujo',
  type: 'flowchart',
  getTools() {
    return [
      { id: 'start', label: 'Inicio', type: 'start', fill: '#6366f1' },
      { id: 'process', label: 'Proceso', type: 'process', fill: '#14b8a6' },
      { id: 'decision', label: 'Decisión', type: 'decision', fill: '#f59e0b' },
      { id: 'input', label: 'Entrada / Salida', type: 'attribute', fill: '#0ea5e9' },
      { id: 'end', label: 'Fin', type: 'end', fill: '#f43f5e' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'f1', type: 'start', text: 'Inicio de Flujo', x: 220, y: 50, width: 160, height: 50, fill: '#6366f1' },
        { id: 'f2', type: 'process', text: 'Ingresar Datos', x: 210, y: 140, width: 180, height: 55, fill: '#14b8a6' },
        { id: 'f3', type: 'decision', text: '¿Datos Válidos?', x: 210, y: 240, width: 180, height: 80, fill: '#f59e0b' },
        { id: 'f4', type: 'process', text: 'Procesar Registro', x: 100, y: 360, width: 180, height: 55, fill: '#0ea5e9' },
        { id: 'f5', type: 'end', text: 'Fin de Flujo', x: 220, y: 470, width: 160, height: 50, fill: '#f43f5e' }
      ],
      connectors: [
        { id: 'fc1', from: 'f1', to: 'f2', label: '' },
        { id: 'fc2', from: 'f2', to: 'f3', label: '' },
        { id: 'fc3', from: 'f3', to: 'f4', label: 'Sí' },
        { id: 'fc4', from: 'f4', to: 'f5', label: '' }
      ]
    };
  }
};
