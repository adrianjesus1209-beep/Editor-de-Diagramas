/* ==========================================
   MAIN APPLICATION CONTROLLER (VISUAL TEMPLATES & ENGINE)
   ========================================== */

import { DiagramStore } from './store.js';
import { DiagramCanvas } from './engine/canvas.js';
import { DiagramExporter } from './engine/exporter.js';
import { HistoryManager } from './engine/history.js';

// Import Diagram Types
import { FlowchartType } from './diagramtypes/flowchart.js';
import { GanttType } from './diagramtypes/gantt.js';
import { SynopticType } from './diagramtypes/synoptic.js';
import { PieType } from './diagramtypes/pie.js';
import { BarType } from './diagramtypes/bar.js';
import { LineType } from './diagramtypes/line.js';
import { ConceptType } from './diagramtypes/concept.js';
import { TreeType } from './diagramtypes/tree.js';
import { OrgType } from './diagramtypes/org.js';
import { VennType } from './diagramtypes/venn.js';
import { UmlType } from './diagramtypes/uml.js';
import { ErType } from './diagramtypes/er.js';

const DIAGRAM_TYPES = {
  flowchart: FlowchartType,
  gantt: GanttType,
  synoptic: SynopticType,
  pie: PieType,
  bar: BarType,
  line: LineType,
  concept: ConceptType,
  tree: TreeType,
  org: OrgType,
  venn: VennType,
  uml: UmlType,
  er: ErType
};

class App {
  constructor() {
    this.store = new DiagramStore();
    this.history = new HistoryManager();
    this.currentProject = null;
    this.activeFilter = 'all';
    this.searchQuery = '';
    this.canvas = null;

    this.initElements();
    this.initEvents();
    this.renderDashboard();
  }

  initElements() {
    this.viewDashboard = document.getElementById('view-dashboard');
    this.viewEditor = document.getElementById('view-editor');
    this.diagramsGrid = document.getElementById('diagrams-grid');

    // Header Controls
    this.btnBrandHome = document.getElementById('btn-brand-home');
    this.btnThemeToggle = document.getElementById('btn-theme-toggle');
    this.btnNewDiagram = document.getElementById('btn-new-diagram');
    this.btnImportJson = document.getElementById('btn-import-json');
    this.fileInputJson = document.getElementById('file-input-json');

    // Search & Filter
    this.searchInput = document.getElementById('search-input');
    this.filterChips = document.getElementById('filter-chips');

    // Modal
    this.modalNew = document.getElementById('modal-new-diagram');
    this.modalClose = document.getElementById('modal-close');
    this.btnCancelModal = document.getElementById('btn-cancel-modal');
    this.btnConfirmCreate = document.getElementById('btn-confirm-create');
    this.newDiagramName = document.getElementById('new-diagram-name');
    this.templatesGrid = document.getElementById('templates-grid');

    // Canvas & Controls
    this.canvasContainer = document.getElementById('canvas-container');
    this.mainSvg = document.getElementById('main-svg');
    this.zoomText = document.getElementById('zoom-text');
    
    this.btnConnectMode = document.getElementById('btn-connect-mode');
    this.btnZoomIn = document.getElementById('btn-zoom-in');
    this.btnZoomOut = document.getElementById('btn-zoom-out');
    this.btnZoomReset = document.getElementById('btn-zoom-reset');

    // Inspector & Sidebar
    this.sidebarTools = document.getElementById('sidebar-tools');
    this.inspectorBody = document.getElementById('inspector-body');
    this.selectedTemplateType = 'flowchart';
  }

  initEvents() {
    // Navigation
    this.btnBrandHome.addEventListener('click', () => this.showDashboard());

    // Theme Toggle
    this.btnThemeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      this.btnThemeToggle.textContent = `Modo: ${next === 'dark' ? 'Oscuro' : 'Claro'}`;
      this.showToast(`Modo ${next === 'dark' ? 'Oscuro' : 'Claro'} activado`, 'info');
    });

    // Connect Mode Toggle
    this.btnConnectMode.addEventListener('click', () => {
      if (this.canvas) {
        const nextState = !this.canvas.connectMode;
        this.canvas.setConnectMode(nextState);
        this.btnConnectMode.textContent = `Conectar: ${nextState ? 'ON' : 'OFF'}`;
        this.btnConnectMode.classList.toggle('btn-primary', nextState);
        this.btnConnectMode.classList.toggle('btn-outline', !nextState);
        this.showToast(nextState ? 'Modo Conectar activado: Haz clic en el elemento A y luego en el B' : 'Modo Conectar desactivado', 'info');
      }
    });

    // Search & Filters
    this.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase();
      this.renderDashboard();
    });

    this.filterChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (chip) {
        this.filterChips.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.activeFilter = chip.getAttribute('data-type');
        this.renderDashboard();
      }
    });

    // Modal Handlers
    this.btnNewDiagram.addEventListener('click', () => this.openNewModal());
    this.modalClose.addEventListener('click', () => this.closeNewModal());
    this.btnCancelModal.addEventListener('click', () => this.closeNewModal());
    this.btnConfirmCreate.addEventListener('click', () => this.createNewDiagram());

    // JSON Import
    this.btnImportJson.addEventListener('click', () => this.fileInputJson.click());
    this.fileInputJson.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        DiagramExporter.importJSON(e.target.files[0], (err, project) => {
          if (err) {
            this.showToast('Error importando archivo JSON', 'error');
          } else {
            this.store.save(project);
            this.showToast('Proyecto importado con éxito', 'success');
            this.renderDashboard();
          }
        });
      }
    });

    // Zoom Controls
    this.btnZoomIn.addEventListener('click', () => {
      if (this.canvas) {
        this.canvas.setZoom(this.canvas.zoom * 1.15);
        this.updateZoomDisplay();
      }
    });
    this.btnZoomOut.addEventListener('click', () => {
      if (this.canvas) {
        this.canvas.setZoom(this.canvas.zoom * 0.85);
        this.updateZoomDisplay();
      }
    });
    this.btnZoomReset.addEventListener('click', () => {
      if (this.canvas) {
        this.canvas.resetZoom();
        this.updateZoomDisplay();
      }
    });
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

  // Generate dynamic vector preview for card thumbnail
  renderCardPreviewSVG(project) {
    const data = project.data || {};
    const nodes = data.nodes || [];
    const connectors = data.connectors || [];

    if (nodes.length === 0) {
      return this.renderTemplateIllustration(project.type);
    }

    let svgContent = `<svg class="mini-diagram-preview" viewBox="0 0 700 400">`;

    connectors.forEach(c => {
      const from = nodes.find(n => n.id === c.from);
      const to = nodes.find(n => n.id === c.to);
      if (from && to) {
        const x1 = from.x + (from.width || 140)/2;
        const y1 = from.y + (from.height || 50)/2;
        const x2 = to.x + (to.width || 140)/2;
        const y2 = to.y + (to.height || 50)/2;
        svgContent += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#14b8a6" stroke-width="4" opacity="0.75"/>`;
      }
    });

    nodes.forEach(n => {
      const w = n.width || 140;
      const h = n.height || 50;
      svgContent += `
        <rect x="${n.x}" y="${n.y}" width="${w}" height="${h}" rx="10" fill="${n.fill || '#6366f1'}" stroke="#ffffff" stroke-width="2" opacity="0.9"/>
        <text x="${n.x + w/2}" y="${n.y + h/2 + 5}" fill="#ffffff" font-size="16" font-weight="700" text-anchor="middle">${n.text || n.title || ''}</text>
      `;
    });

    svgContent += `</svg>`;
    return svgContent;
  }

  // Generate mini SVG illustrations for Modal templates
  renderTemplateIllustration(type) {
    switch (type) {
      case 'flowchart':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="50" y="10" width="60" height="22" rx="11" fill="#6366f1"/>
            <line x1="80" y1="32" x2="80" y2="44" stroke="#14b8a6" stroke-width="2.5"/>
            <rect x="40" y="44" width="80" height="24" rx="4" fill="#14b8a6"/>
            <line x1="80" y1="68" x2="80" y2="78" stroke="#14b8a6" stroke-width="2.5"/>
            <polygon points="80,78 105,89 80,100 55,89" fill="#f59e0b"/>
          </svg>
        `;
      case 'gantt':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <line x1="20" y1="20" x2="140" y2="20" stroke="#334155" stroke-width="2"/>
            <rect x="20" y="30" width="60" height="14" rx="4" fill="#6366f1"/>
            <rect x="65" y="52" width="70" height="14" rx="4" fill="#14b8a6"/>
            <rect x="100" y="74" width="40" height="14" rx="4" fill="#f59e0b"/>
          </svg>
        `;
      case 'synoptic':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="15" y="38" width="45" height="24" rx="4" fill="#6366f1"/>
            <path d="M 65 20 C 75 20, 75 35, 82 35 C 75 35, 75 50, 65 50" fill="none" stroke="#14b8a6" stroke-width="2.5"/>
            <rect x="90" y="15" width="55" height="20" rx="4" fill="#14b8a6"/>
            <rect x="90" y="45" width="55" height="20" rx="4" fill="#0ea5e9"/>
          </svg>
        `;
      case 'pie':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <path d="M 80 50 L 80 15 A 35 35 0 0 1 115 50 Z" fill="#6366f1"/>
            <path d="M 80 50 L 115 50 A 35 35 0 1 1 80 15 Z" fill="#14b8a6"/>
            <circle cx="80" cy="50" r="15" fill="#0f172a"/>
          </svg>
        `;
      case 'bar':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <line x1="25" y1="15" x2="25" y2="85" stroke="#334155" stroke-width="2"/>
            <line x1="25" y1="85" x2="140" y2="85" stroke="#334155" stroke-width="2"/>
            <rect x="35" y="35" width="22" height="50" rx="3" fill="#6366f1"/>
            <rect x="68" y="20" width="22" height="65" rx="3" fill="#14b8a6"/>
            <rect x="101" y="45" width="22" height="40" rx="3" fill="#f59e0b"/>
          </svg>
        `;
      case 'line':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <line x1="25" y1="15" x2="25" y2="85" stroke="#334155" stroke-width="2"/>
            <line x1="25" y1="85" x2="140" y2="85" stroke="#334155" stroke-width="2"/>
            <path d="M 35 65 L 70 30 L 105 50 L 135 20" fill="none" stroke="#6366f1" stroke-width="3"/>
            <circle cx="35" cy="65" r="4" fill="#14b8a6"/>
            <circle cx="70" cy="30" r="4" fill="#14b8a6"/>
            <circle cx="105" cy="50" r="4" fill="#14b8a6"/>
            <circle cx="135" cy="20" r="4" fill="#14b8a6"/>
          </svg>
        `;
      case 'concept':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="55" y="10" width="50" height="22" rx="4" fill="#6366f1"/>
            <line x1="80" y1="32" x2="40" y2="65" stroke="#14b8a6" stroke-width="2"/>
            <line x1="80" y1="32" x2="120" y2="65" stroke="#14b8a6" stroke-width="2"/>
            <rect x="15" y="65" width="50" height="22" rx="4" fill="#14b8a6"/>
            <rect x="95" y="65" width="50" height="22" rx="4" fill="#f59e0b"/>
          </svg>
        `;
      case 'tree':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="60" y="10" width="40" height="20" rx="4" fill="#6366f1"/>
            <line x1="80" y1="30" x2="80" y2="45" stroke="#334155" stroke-width="2"/>
            <line x1="40" y1="45" x2="120" y2="45" stroke="#334155" stroke-width="2"/>
            <line x1="40" y1="45" x2="40" y2="60" stroke="#334155" stroke-width="2"/>
            <line x1="120" y1="45" x2="120" y2="60" stroke="#334155" stroke-width="2"/>
            <rect x="20" y="60" width="40" height="20" rx="4" fill="#0ea5e9"/>
            <rect x="100" y="60" width="40" height="20" rx="4" fill="#0ea5e9"/>
          </svg>
        `;
      case 'org':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="50" y="10" width="60" height="24" rx="4" fill="#6366f1"/>
            <line x1="80" y1="34" x2="80" y2="52" stroke="#14b8a6" stroke-width="2"/>
            <line x1="40" y1="52" x2="120" y2="52" stroke="#14b8a6" stroke-width="2"/>
            <line x1="40" y1="52" x2="40" y2="66" stroke="#14b8a6" stroke-width="2"/>
            <line x1="120" y1="52" x2="120" y2="66" stroke="#14b8a6" stroke-width="2"/>
            <rect x="15" y="66" width="50" height="22" rx="4" fill="#14b8a6"/>
            <rect x="95" y="66" width="50" height="22" rx="4" fill="#14b8a6"/>
          </svg>
        `;
      case 'venn':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <circle cx="65" cy="50" r="32" fill="#6366f1" opacity="0.6"/>
            <circle cx="95" cy="50" r="32" fill="#14b8a6" opacity="0.6"/>
          </svg>
        `;
      case 'uml':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="40" y="15" width="80" height="70" rx="4" fill="#1e293b" stroke="#6366f1" stroke-width="2"/>
            <line x1="40" y1="38" x2="120" y2="38" stroke="#6366f1" stroke-width="1.5"/>
            <line x1="40" y1="62" x2="120" y2="62" stroke="#6366f1" stroke-width="1.5"/>
            <text x="80" y="30" fill="#ffffff" font-size="10" font-weight="700" text-anchor="middle">Clase</text>
          </svg>
        `;
      case 'er':
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="15" y="35" width="45" height="30" rx="3" fill="#6366f1"/>
            <line x1="60" y1="50" x2="80" y2="50" stroke="#f59e0b" stroke-width="2"/>
            <polygon points="100,35 120,50 100,65 80,50" fill="#f59e0b"/>
          </svg>
        `;
      default:
        return `
          <svg viewBox="0 0 160 100" class="template-mini-svg">
            <rect x="40" y="25" width="80" height="50" rx="6" fill="#6366f1"/>
          </svg>
        `;
    }
  }

  renderDashboard() {
    let projects = this.store.getAll();

    if (this.activeFilter !== 'all') {
      projects = projects.filter(p => p.type === this.activeFilter);
    }

    if (this.searchQuery) {
      projects = projects.filter(p => 
        p.name.toLowerCase().includes(this.searchQuery) || 
        (p.type && p.type.toLowerCase().includes(this.searchQuery))
      );
    }

    if (projects.length === 0) {
      this.diagramsGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No hay diagramas en esta sección</h3>
          <p>Haz clic en "Nuevo Diagrama" para comenzar a crear.</p>
        </div>
      `;
      return;
    }

    this.diagramsGrid.innerHTML = projects.map(p => {
      const typeObj = DIAGRAM_TYPES[p.type] || { name: p.type };
      const date = new Date(p.updatedAt || p.createdAt).toLocaleDateString('es-ES', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
      const previewSvg = this.renderCardPreviewSVG(p);

      return `
        <div class="diagram-card fade-in" data-id="${p.id}">
          <div class="card-thumbnail" onclick="window.app.openEditor('${p.id}')">
            <span class="card-type-badge">${typeObj.name || p.type}</span>
            ${previewSvg}
          </div>
          <div class="card-body">
            <h3 class="card-title">${p.name}</h3>
            <span class="card-date">Actualizado: ${date}</span>
            <div class="card-actions">
              <button class="btn btn-primary btn-sm" onclick="window.app.openEditor('${p.id}')">Editar Diagrama</button>
              <div class="card-actions-group">
                <button class="btn btn-outline btn-sm" title="Duplicar" onclick="window.app.duplicateProject('${p.id}')">Duplicar</button>
                <button class="btn btn-outline btn-sm" title="Exportar JSON" onclick="window.app.exportProjectJSON('${p.id}')">JSON</button>
                <button class="btn btn-danger btn-sm" title="Eliminar" onclick="window.app.deleteProject('${p.id}')">Eliminar</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  openNewModal() {
    this.newDiagramName.value = '';
    this.renderTemplatesGrid();
    this.modalNew.classList.add('active');
  }

  closeNewModal() {
    this.modalNew.classList.remove('active');
  }

  renderTemplatesGrid() {
    const list = Object.keys(DIAGRAM_TYPES).map(key => {
      const t = DIAGRAM_TYPES[key];
      const illustrationSvg = this.renderTemplateIllustration(key);
      return `
        <div class="template-card ${key === this.selectedTemplateType ? 'selected' : ''}" data-key="${key}" onclick="window.app.selectTemplate('${key}')">
          <div class="template-preview-box">
            ${illustrationSvg}
          </div>
          <span class="template-name">${t.name}</span>
        </div>
      `;
    });
    this.templatesGrid.innerHTML = list.join('');
  }

  selectTemplate(key) {
    this.selectedTemplateType = key;
    this.renderTemplatesGrid();
  }

  createNewDiagram() {
    const name = this.newDiagramName.value.trim() || `Nuevo ${DIAGRAM_TYPES[this.selectedTemplateType].name}`;
    const handler = DIAGRAM_TYPES[this.selectedTemplateType];
    const defaultData = handler && handler.createDefaultData ? handler.createDefaultData() : { nodes: [], connectors: [] };

    const newProj = {
      id: 'diag_' + Date.now(),
      name: name,
      type: this.selectedTemplateType,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      data: defaultData
    };

    this.store.save(newProj);
    this.closeNewModal();
    this.showToast('Diagrama creado con éxito', 'success');
    this.openEditor(newProj.id);
  }

  showDashboard() {
    this.viewEditor.style.display = 'none';
    this.viewDashboard.style.display = 'flex';
    this.renderDashboard();
  }

  openEditor(id) {
    this.currentProject = this.store.getById(id);
    if (!this.currentProject) return;

    this.viewDashboard.style.display = 'none';
    this.viewEditor.style.display = 'flex';

    this.initCanvas();
    this.renderSidebarTools();
    this.renderInspector();
  }

  initCanvas() {
    this.canvas = new DiagramCanvas(this.canvasContainer, this.mainSvg, {
      onDataChange: (data) => {
        this.currentProject.data = data;
        this.store.save(this.currentProject);
      },
      onSelectNode: (node) => {
        this.renderInspector(node);
      }
    });

    this.canvas.setData(this.currentProject.data);
  }

  renderSidebarTools() {
    const typeObj = DIAGRAM_TYPES[this.currentProject.type];
    const tools = typeObj && typeObj.getTools ? typeObj.getTools() : [];

    let html = `
      <div class="tool-group">
        <span class="tool-group-title">Agregar Elementos</span>
        <div style="display:flex; flex-direction:column; gap:0.5rem; margin-top:0.4rem;">
    `;

    tools.forEach(t => {
      html += `
        <button class="btn btn-outline" style="justify-content:flex-start;" onclick="window.app.addNodeFromTool('${t.type}', '${t.label}', '${t.fill}')">
          <span>+ ${t.label}</span>
        </button>
      `;
    });

    html += `
        </div>
      </div>
      <div class="tool-group" style="margin-top:1.5rem;">
        <span class="tool-group-title">Acciones del Proyecto</span>
        <button class="btn btn-secondary" style="width:100%; margin-bottom:0.5rem;" onclick="window.app.exportPNG()">Exportar Imagen PNG</button>
        <button class="btn btn-secondary" style="width:100%; margin-bottom:0.5rem;" onclick="window.app.exportSVG()">Exportar Vector SVG</button>
        <button class="btn btn-outline" style="width:100%; margin-bottom:0.5rem;" onclick="window.app.exportJSON()">Exportar Proyecto JSON</button>
        <button class="btn btn-danger" style="width:100%;" onclick="window.app.deleteSelectedElement()">Eliminar Seleccionado</button>
      </div>
    `;

    this.sidebarTools.innerHTML = html;
  }

  addNodeFromTool(type, label, fill) {
    if (this.canvas) {
      this.canvas.addNode({
        type: type,
        text: label,
        fill: fill || '#6366f1',
        stroke: '#4f46e5',
        x: 220,
        y: 180
      });
      this.showToast(`Elemento "${label}" agregado al lienzo`, 'info');
    }
  }

  renderInspector(selectedNode = null) {
    if (!selectedNode) {
      this.inspectorBody.innerHTML = `
        <div class="property-field">
          <label class="property-label">Nombre del Diagrama</label>
          <input type="text" class="property-input" value="${this.currentProject.name}" onchange="window.app.updateProjectName(this.value)">
        </div>
        <p style="font-size:0.8rem; color:var(--text-muted); margin-top:1rem; line-height:1.4;">
          <strong>Instrucciones de Edición y Unión:</strong><br>
          • Haz doble clic en cualquier elemento para editar su texto.<br>
          • Haz clic en "Conectar: OFF" para activar el modo de unión.<br>
          • Arrastra los puntos de los bordes para unir elementos.
        </p>
      `;
      return;
    }

    this.inspectorBody.innerHTML = `
      <div class="property-field">
        <label class="property-label">Texto del Elemento</label>
        <input type="text" class="property-input" value="${selectedNode.text || selectedNode.title || ''}" oninput="window.app.updateNodeText('${selectedNode.id}', this.value)">
      </div>
      <div class="property-field">
        <label class="property-label">Color de Relleno</label>
        <div class="color-picker-group">
          <input type="color" class="color-swatch-input" value="${selectedNode.fill || '#6366f1'}" onchange="window.app.updateNodeColor('${selectedNode.id}', this.value)">
        </div>
      </div>
      <div style="margin-top:1rem;">
        <button class="btn btn-danger" style="width:100%;" onclick="window.app.deleteSelectedElement()">Eliminar Elemento</button>
      </div>
    `;
  }

  updateProjectName(newName) {
    this.currentProject.name = newName;
    this.store.save(this.currentProject);
  }

  updateNodeText(id, newText) {
    const node = this.canvas.getNodeById(id);
    if (node) {
      node.text = newText;
      this.canvas.render();
      this.store.save(this.currentProject);
    }
  }

  updateNodeColor(id, color) {
    const node = this.canvas.getNodeById(id);
    if (node) {
      node.fill = color;
      this.canvas.render();
      this.store.save(this.currentProject);
    }
  }

  deleteSelectedElement() {
    if (this.canvas) {
      this.canvas.deleteSelected();
      this.showToast('Elemento eliminado', 'info');
    }
  }

  updateZoomDisplay() {
    if (this.canvas) {
      this.zoomText.textContent = `${Math.round(this.canvas.zoom * 100)}%`;
    }
  }

  duplicateProject(id) {
    this.store.duplicate(id);
    this.showToast('Proyecto duplicado correctamente', 'success');
    this.renderDashboard();
  }

  exportProjectJSON(id) {
    const proj = this.store.getById(id);
    if (proj) DiagramExporter.exportJSON(proj);
  }

  exportPNG() {
    DiagramExporter.exportPNG(this.mainSvg, `${this.currentProject.name}.png`);
  }

  exportSVG() {
    DiagramExporter.exportSVG(this.mainSvg, `${this.currentProject.name}.svg`);
  }

  exportJSON() {
    DiagramExporter.exportJSON(this.currentProject);
  }

  deleteProject(id) {
    if (confirm('¿Estás seguro de eliminar este diagrama?')) {
      this.store.delete(id);
      this.showToast('Diagrama eliminado', 'info');
      this.renderDashboard();
    }
  }
}

// Global App Initialization
window.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
