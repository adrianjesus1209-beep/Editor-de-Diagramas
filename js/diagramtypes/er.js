/* ==========================================
   DIAGRAM TYPE: ER DIAGRAM (ENTIDAD-RELACIÓN)
   ========================================== */

export const ErType = {
  name: 'Diagrama ER',
  type: 'er',
  getTools() {
    return [
      { id: 'entity', label: 'Entidad', type: 'process', fill: '#6366f1' },
      { id: 'relationship', label: 'Relación', type: 'relationship', fill: '#f59e0b' },
      { id: 'attribute', label: 'Atributo', type: 'attribute', fill: '#0ea5e9' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'e1', type: 'process', text: 'Empleado', x: 100, y: 150, width: 140, height: 60, fill: '#6366f1' },
        { id: 'r1', type: 'relationship', text: 'Pertenece', x: 300, y: 145, width: 130, height: 70, fill: '#f59e0b' },
        { id: 'e2', type: 'process', text: 'Departamento', x: 500, y: 150, width: 150, height: 60, fill: '#6366f1' },
        { id: 'a1', type: 'attribute', text: 'ID_Emp (PK)', x: 100, y: 50, width: 120, height: 45, fill: '#0ea5e9' }
      ],
      connectors: [
        { id: 'erc1', from: 'a1', to: 'e1', label: '' },
        { id: 'erc2', from: 'e1', to: 'r1', label: 'N' },
        { id: 'erc3', from: 'r1', to: 'e2', label: '1' }
      ]
    };
  }
};
