/* ==========================================
   DIAGRAM TYPE: ORG CHART (ORGANIGRAMA)
   ========================================== */

export const OrgType = {
  name: 'Organigrama',
  type: 'org',
  getTools() {
    return [
      { id: 'director', label: 'Director / CEO', type: 'process', fill: '#6366f1' },
      { id: 'manager', label: 'Gerente / Líder', type: 'process', fill: '#14b8a6' },
      { id: 'employee', label: 'Empleado / Asistente', type: 'process', fill: '#0ea5e9' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'o1', type: 'process', text: 'Director Ejecutivo (CEO)', x: 240, y: 50, width: 200, height: 60, fill: '#6366f1' },
        { id: 'o2', type: 'process', text: 'Gerente de Tecnología', x: 100, y: 160, width: 180, height: 55, fill: '#14b8a6' },
        { id: 'o3', type: 'process', text: 'Gerente de Marketing', x: 380, y: 160, width: 180, height: 55, fill: '#14b8a6' },
        { id: 'o4', type: 'process', text: 'Desarrollador Lead', x: 100, y: 270, width: 180, height: 50, fill: '#0ea5e9' }
      ],
      connectors: [
        { id: 'oc1', from: 'o1', to: 'o2', label: '' },
        { id: 'oc2', from: 'o1', to: 'o3', label: '' },
        { id: 'oc3', from: 'o2', to: 'o4', label: '' }
      ]
    };
  }
};
