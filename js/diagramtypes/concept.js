/* ==========================================
   DIAGRAM TYPE: CONCEPT MAP (DIAGRAMA CONCEPTUAL)
   ========================================== */

export const ConceptType = {
  name: 'Diagrama Conceptual',
  type: 'concept',
  getTools() {
    return [
      { id: 'concept', label: 'Concepto', type: 'concept', fill: '#6366f1' },
      { id: 'subconcept', label: 'Sub-Concepto', type: 'concept', fill: '#14b8a6' }
    ];
  },
  createDefaultData() {
    return {
      nodes: [
        { id: 'c1', type: 'concept', text: 'Energía', x: 250, y: 80, width: 160, height: 60, fill: '#6366f1' },
        { id: 'c2', type: 'concept', text: 'Energía Renovable', x: 120, y: 220, width: 170, height: 60, fill: '#14b8a6' },
        { id: 'c3', type: 'concept', text: 'Energía No Renovable', x: 360, y: 220, width: 180, height: 60, fill: '#f59e0b' }
      ],
      connectors: [
        { id: 'cc1', from: 'c1', to: 'c2', label: 'puede ser' },
        { id: 'cc2', from: 'c1', to: 'c3', label: 'puede ser' }
      ]
    };
  }
};
