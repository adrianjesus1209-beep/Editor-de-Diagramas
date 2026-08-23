/* ==========================================
   STORAGE MANAGER (IndexedDB & LocalStorage)
   ========================================== */

const STORAGE_KEY = 'diagramcraft_projects_v2';

export class DiagramStore {
  constructor() {
    this.projects = this.loadAll();
    if (this.projects.length === 0) {
      this.initDefaultProjects();
    }
  }

  loadAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error loading projects:', e);
      return [];
    }
  }

  saveAll() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.projects));
    } catch (e) {
      console.error('Error saving projects:', e);
    }
  }

  getAll() {
    return this.projects;
  }

  getById(id) {
    return this.projects.find(p => p.id === id);
  }

  save(project) {
    const existingIndex = this.projects.findIndex(p => p.id === project.id);
    project.updatedAt = new Date().toISOString();

    if (existingIndex >= 0) {
      this.projects[existingIndex] = project;
    } else {
      project.createdAt = project.createdAt || new Date().toISOString();
      this.projects.unshift(project);
    }
    this.saveAll();
    return project;
  }

  delete(id) {
    this.projects = this.projects.filter(p => p.id !== id);
    this.saveAll();
  }

  duplicate(id) {
    const original = this.getById(id);
    if (!original) return null;
    
    const clone = JSON.parse(JSON.stringify(original));
    clone.id = 'diag_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    clone.name = `${original.name} (Copia)`;
    clone.createdAt = new Date().toISOString();
    clone.updatedAt = new Date().toISOString();
    
    this.projects.unshift(clone);
    this.saveAll();
    return clone;
  }

  // Sample projects for ALL 12 diagram types
  initDefaultProjects() {
    const defaults = [
      {
        id: 'sample_flowchart',
        name: 'Proceso de Registro de Usuario',
        type: 'flowchart',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'n1', type: 'start', text: 'Inicio de Registro', x: 220, y: 50, width: 160, height: 50, fill: '#6366f1' },
            { id: 'n2', type: 'process', text: 'Ingresar Datos de Usuario', x: 210, y: 140, width: 180, height: 55, fill: '#14b8a6' },
            { id: 'n3', type: 'decision', text: '¿Credenciales Válidas?', x: 210, y: 240, width: 180, height: 80, fill: '#f59e0b' },
            { id: 'n4', type: 'process', text: 'Guardar Cuenta', x: 100, y: 360, width: 180, height: 55, fill: '#0ea5e9' },
            { id: 'n5', type: 'start', text: 'Fin del Proceso', x: 220, y: 470, width: 160, height: 50, fill: '#f43f5e' }
          ],
          connectors: [
            { id: 'c1', from: 'n1', to: 'n2', label: '' },
            { id: 'c2', from: 'n2', to: 'n3', label: '' },
            { id: 'c3', from: 'n3', to: 'n4', label: 'Sí' },
            { id: 'c4', from: 'n4', to: 'n5', label: '' }
          ]
        }
      },
      {
        id: 'sample_gantt',
        name: 'Cronograma Desarrollo Móvil',
        type: 'gantt',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'gt1', type: 'process', text: '1. Planificación (Días 1-5)', x: 100, y: 80, width: 220, height: 50, fill: '#6366f1' },
            { id: 'gt2', type: 'process', text: '2. Diseño UX/UI (Días 4-10)', x: 360, y: 80, width: 220, height: 50, fill: '#14b8a6' },
            { id: 'gt3', type: 'process', text: '3. Desarrollo (Días 9-18)', x: 100, y: 200, width: 220, height: 50, fill: '#0ea5e9' },
            { id: 'gt4', type: 'decision', text: 'Hito: Compilación APK', x: 360, y: 200, width: 220, height: 60, fill: '#f59e0b' }
          ],
          connectors: [
            { id: 'gc1', from: 'gt1', to: 'gt2', label: 'Dependencia' },
            { id: 'gc2', from: 'gt2', to: 'gt3', label: 'Inicia tras diseño' },
            { id: 'gc3', from: 'gt3', to: 'gt4', label: 'Finaliza' }
          ]
        }
      },
      {
        id: 'sample_synoptic',
        name: 'Cuadro Sinóptico de Sistemas',
        type: 'synoptic',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 's1', type: 'process', text: 'Sistemas Operativos', x: 60, y: 150, width: 180, height: 60, fill: '#6366f1' },
            { id: 's2', type: 'process', text: 'Escritorio (PC)', x: 290, y: 80, width: 150, height: 50, fill: '#14b8a6' },
            { id: 's3', type: 'process', text: 'Dispositivos Móviles', x: 290, y: 220, width: 150, height: 50, fill: '#14b8a6' },
            { id: 's4', type: 'attribute', text: 'Windows & Linux', x: 480, y: 80, width: 140, height: 45, fill: '#0ea5e9' },
            { id: 's5', type: 'attribute', text: 'Android APK', x: 480, y: 220, width: 140, height: 45, fill: '#0ea5e9' }
          ],
          connectors: [
            { id: 'sc1', from: 's1', to: 's2', label: '{' },
            { id: 'sc2', from: 's1', to: 's3', label: '{' },
            { id: 'sc3', from: 's2', to: 's4', label: '{' },
            { id: 'sc4', from: 's3', to: 's5', label: '{' }
          ]
        }
      },
      {
        id: 'sample_pie',
        name: 'Distribución de Uso por Sección',
        type: 'pie',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'p_center', type: 'circle', text: 'Total 100%', x: 260, y: 180, width: 140, height: 60, fill: '#6366f1' },
            { id: 'p1', type: 'attribute', text: 'Flujo (40%)', x: 80, y: 80, width: 140, height: 50, fill: '#14b8a6' },
            { id: 'p2', type: 'attribute', text: 'UML (30%)', x: 440, y: 80, width: 140, height: 50, fill: '#f59e0b' },
            { id: 'p3', type: 'attribute', text: 'ER (20%)', x: 80, y: 280, width: 140, height: 50, fill: '#0ea5e9' },
            { id: 'p4', type: 'attribute', text: 'Otros (10%)', x: 440, y: 280, width: 140, height: 50, fill: '#f43f5e' }
          ],
          connectors: [
            { id: 'pc1', from: 'p_center', to: 'p1', label: '40%' },
            { id: 'pc2', from: 'p_center', to: 'p2', label: '30%' },
            { id: 'pc3', from: 'p_center', to: 'p3', label: '20%' },
            { id: 'pc4', from: 'p_center', to: 'p4', label: '10%' }
          ]
        }
      },
      {
        id: 'sample_bar',
        name: 'Métricas de Producción Anual',
        type: 'bar',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'b_main', type: 'process', text: 'Reporte Anual', x: 240, y: 40, width: 180, height: 50, fill: '#6366f1' },
            { id: 'b1', type: 'process', text: 'Enero: 85 U', x: 80, y: 140, width: 160, height: 50, fill: '#14b8a6' },
            { id: 'b2', type: 'process', text: 'Febrero: 95 U', x: 270, y: 140, width: 160, height: 50, fill: '#0ea5e9' },
            { id: 'b3', type: 'process', text: 'Marzo: 60 U', x: 460, y: 140, width: 160, height: 50, fill: '#f59e0b' }
          ],
          connectors: [
            { id: 'bc1', from: 'b_main', to: 'b1', label: '' },
            { id: 'bc2', from: 'b_main', to: 'b2', label: '' },
            { id: 'bc3', from: 'b_main', to: 'b3', label: '' }
          ]
        }
      },
      {
        id: 'sample_line',
        name: 'Gráfico de Crecimiento de Usuarios',
        type: 'line',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'lp1', type: 'circle', text: 'Mes 1: 100', x: 80, y: 180, width: 130, height: 45, fill: '#6366f1' },
            { id: 'lp2', type: 'attribute', text: 'Mes 2: 250', x: 250, y: 100, width: 130, height: 45, fill: '#14b8a6' },
            { id: 'lp3', type: 'attribute', text: 'Mes 3: 500', x: 420, y: 60, width: 130, height: 45, fill: '#f59e0b' }
          ],
          connectors: [
            { id: 'lc1', from: 'lp1', to: 'lp2', label: 'Crecimiento' },
            { id: 'lc2', from: 'lp2', to: 'lp3', label: 'Crecimiento' }
          ]
        }
      },
      {
        id: 'sample_concept',
        name: 'Mapa Conceptual de Inteligencia Artificial',
        type: 'concept',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'c1', type: 'process', text: 'Inteligencia Artificial', x: 230, y: 50, width: 200, height: 55, fill: '#6366f1' },
            { id: 'c2', type: 'process', text: 'Machine Learning', x: 100, y: 170, width: 170, height: 50, fill: '#14b8a6' },
            { id: 'c3', type: 'process', text: 'Deep Learning', x: 370, y: 170, width: 170, height: 50, fill: '#0ea5e9' }
          ],
          connectors: [
            { id: 'cc1', from: 'c1', to: 'c2', label: 'incluye' },
            { id: 'cc2', from: 'c1', to: 'c3', label: 'utiliza redes' }
          ]
        }
      },
      {
        id: 'sample_tree',
        name: 'Estructura de Archivos del Proyecto',
        type: 'tree',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'tr1', type: 'process', text: 'Directorio Raíz /', x: 240, y: 40, width: 180, height: 50, fill: '#6366f1' },
            { id: 'tr2', type: 'process', text: 'Carpeta /css', x: 120, y: 140, width: 140, height: 45, fill: '#0ea5e9' },
            { id: 'tr3', type: 'process', text: 'Carpeta /js', x: 380, y: 140, width: 140, height: 45, fill: '#0ea5e9' },
            { id: 'tr4', type: 'attribute', text: 'main.css', x: 120, y: 240, width: 120, height: 40, fill: '#10b981' },
            { id: 'tr5', type: 'attribute', text: 'app.js', x: 380, y: 240, width: 120, height: 40, fill: '#10b981' }
          ],
          connectors: [
            { id: 'tc1', from: 'tr1', to: 'tr2', label: '' },
            { id: 'tc2', from: 'tr1', to: 'tr3', label: '' },
            { id: 'tc3', from: 'tr2', to: 'tr4', label: '' },
            { id: 'tc4', from: 'tr3', to: 'tr5', label: '' }
          ]
        }
      },
      {
        id: 'sample_org',
        name: 'Organigrama Empresa de Software',
        type: 'org',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'o1', type: 'process', text: 'Director Ejecutivo (CEO)', x: 230, y: 40, width: 200, height: 55, fill: '#6366f1' },
            { id: 'o2', type: 'process', text: 'Gerente de Desarrollo', x: 90, y: 150, width: 180, height: 50, fill: '#14b8a6' },
            { id: 'o3', type: 'process', text: 'Gerente de Producto', x: 370, y: 150, width: 180, height: 50, fill: '#14b8a6' },
            { id: 'o4', type: 'attribute', text: 'Líder Técnico Frontend', x: 90, y: 260, width: 180, height: 45, fill: '#0ea5e9' }
          ],
          connectors: [
            { id: 'oc1', from: 'o1', to: 'o2', label: '' },
            { id: 'oc2', from: 'o1', to: 'o3', label: '' },
            { id: 'oc3', from: 'o2', to: 'o4', label: '' }
          ]
        }
      },
      {
        id: 'sample_venn',
        name: 'Diagrama de Venn Desarrollo Web y Móvil',
        type: 'venn',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'v1', type: 'attribute', text: 'Plataforma Web (PC)', x: 90, y: 120, width: 180, height: 70, fill: '#6366f1' },
            { id: 'v2', type: 'attribute', text: 'Plataforma Móvil (APK)', x: 370, y: 120, width: 180, height: 70, fill: '#14b8a6' },
            { id: 'v3', type: 'decision', text: 'Intersección: SPA / PWA', x: 230, y: 240, width: 180, height: 70, fill: '#f59e0b' }
          ],
          connectors: [
            { id: 'vc1', from: 'v1', to: 'v3', label: 'Multiplataforma' },
            { id: 'vc2', from: 'v2', to: 'v3', label: 'Multiplataforma' }
          ]
        }
      },
      {
        id: 'sample_uml',
        name: 'Diagrama de Clases Sistema E-Commerce',
        type: 'uml',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            {
              id: 'u1',
              type: 'process',
              text: 'Usuario (+ login(), + logout())',
              x: 100,
              y: 100,
              width: 220,
              height: 70,
              fill: '#1e293b',
              stroke: '#6366f1'
            },
            {
              id: 'u2',
              type: 'process',
              text: 'Pedido (+ calcularTotal())',
              x: 390,
              y: 100,
              width: 220,
              height: 70,
              fill: '#1e293b',
              stroke: '#14b8a6'
            }
          ],
          connectors: [
            { id: 'um1', from: 'u1', to: 'u2', label: '1..* realiza' }
          ]
        }
      },
      {
        id: 'sample_er',
        name: 'Modelo Entidad-Relación Base de Datos',
        type: 'er',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        data: {
          nodes: [
            { id: 'e1', type: 'process', text: 'Cliente', x: 90, y: 140, width: 140, height: 55, fill: '#6366f1' },
            { id: 'r1', type: 'relationship', text: 'Realiza', x: 290, y: 135, width: 130, height: 65, fill: '#f59e0b' },
            { id: 'e2', type: 'process', text: 'Orden', x: 490, y: 140, width: 140, height: 55, fill: '#6366f1' },
            { id: 'a1', type: 'attribute', text: 'ID_Cliente (PK)', x: 90, y: 40, width: 130, height: 45, fill: '#0ea5e9' }
          ],
          connectors: [
            { id: 'erc1', from: 'a1', to: 'e1', label: '' },
            { id: 'erc2', from: 'e1', to: 'r1', label: '1' },
            { id: 'erc3', from: 'r1', to: 'e2', label: 'N' }
          ]
        }
      }
    ];

    this.projects = defaults;
    this.saveAll();
  }
}
