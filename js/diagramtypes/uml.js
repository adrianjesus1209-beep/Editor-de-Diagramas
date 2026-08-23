/* ==========================================
   DIAGRAM TYPE: UML DIAGRAM (DIAGRAMAS UML)
   ========================================== */

export const UmlType = {
  name: 'Diagrama UML',
  type: 'uml',
  getTools() {
    return [
      { id: 'uml_class', label: 'Clase UML', type: 'uml_class', fill: '#1e293b' },
      { id: 'uml_actor', label: 'Actor', type: 'circle', fill: '#6366f1' },
      { id: 'uml_usecase', label: 'Caso de Uso', type: 'attribute', fill: '#14b8a6' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        {
          id: 'u1',
          type: 'uml_class',
          title: 'Usuario',
          text: 'Usuario',
          attributes: ['+ id: int', '+ nombre: string'],
          methods: ['+ login()', '+ logout()'],
          x: 120,
          y: 100,
          width: 180,
          height: 140,
          fill: '#1e293b',
          stroke: '#6366f1'
        },
        {
          id: 'u2',
          type: 'uml_class',
          title: 'Sesión',
          text: 'Sesión',
          attributes: ['+ token: string', '+ expiracion: Date'],
          methods: ['+ validar()'],
          x: 380,
          y: 100,
          width: 180,
          height: 140,
          fill: '#1e293b',
          stroke: '#14b8a6'
        }
      ],
      connectors: [
        { id: 'um1', from: 'u1', to: 'u2', label: '1..1 activa' }
      ]
    };
  }
};
