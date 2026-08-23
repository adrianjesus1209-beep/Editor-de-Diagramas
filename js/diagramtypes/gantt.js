/* ==========================================
   DIAGRAM TYPE: GANTT CHART (DIAGRAMA DE GANTT)
   ========================================== */

export const GanttType = {
  name: 'Diagrama de Gantt',
  type: 'gantt',
  getTools() {
    return [
      { id: 'gantt_task1', label: 'Tarea de Fase 1', type: 'process', fill: '#6366f1' },
      { id: 'gantt_task2', label: 'Tarea de Fase 2', type: 'process', fill: '#14b8a6' },
      { id: 'gantt_milestone', label: 'Hito del Proyecto', type: 'decision', fill: '#f59e0b' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'gt1', type: 'process', text: '1. Planificación (Días 1-5)', x: 100, y: 80, width: 220, height: 50, fill: '#6366f1' },
        { id: 'gt2', type: 'process', text: '2. Diseño UX/UI (Días 4-10)', x: 360, y: 80, width: 220, height: 50, fill: '#14b8a6' },
        { id: 'gt3', type: 'process', text: '3. Desarrollo (Días 9-18)', x: 100, y: 200, width: 220, height: 50, fill: '#0ea5e9' },
        { id: 'gt4', type: 'decision', text: 'Hito: Lanzamiento APK', x: 360, y: 200, width: 220, height: 60, fill: '#f59e0b' }
      ],
      connectors: [
        { id: 'gc1', from: 'gt1', to: 'gt2', label: 'Dependencia' },
        { id: 'gc2', from: 'gt2', to: 'gt3', label: 'Inicia tras diseño' },
        { id: 'gc3', from: 'gt3', to: 'gt4', label: 'Finaliza' }
      ]
    };
  }
};
