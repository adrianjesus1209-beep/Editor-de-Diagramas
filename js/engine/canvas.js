/* ==========================================
   INTERACTIVE CANVAS ENGINE (LIVE LINE DRAGGING & PULLING)
   ========================================== */

export class DiagramCanvas {
  constructor(container, svgElement, options = {}) {
    this.container = container;
    this.svg = svgElement;
    this.onDataChange = options.onDataChange || (() => {});
    this.onSelectNode = options.onSelectNode || (() => {});
    
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    
    this.connectMode = false;
    this.isPanning = false;
    this.isDraggingNode = false;
    this.isConnecting = false;
    this.isDraggingControlPoint = false;
    
    this.connectStartNodeId = null;
    this.hoverTargetNodeId = null;
    this.draggedNodeId = null;
    this.draggedConnectorId = null;
    this.selectedNodeId = null;
    this.selectedConnectorId = null;
    
    this.mouseCanvasPos = { x: 0, y: 0 };
    this.dragStart = { x: 0, y: 0 };
    this.data = { nodes: [], connectors: [] };
    
    this.initEvents();
  }

  setData(data) {
    this.data = data || { nodes: [], connectors: [] };
    this.render();
  }

  getData() {
    return this.data;
  }

  setConnectMode(enabled) {
    this.connectMode = enabled;
    this.connectStartNodeId = null;
    this.render();
  }

  setZoom(zoomFactor) {
    this.zoom = Math.max(0.3, Math.min(3, zoomFactor));
    this.updateTransform();
  }

  resetZoom() {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.updateTransform();
  }

  updateTransform() {
    let group = this.svg.querySelector('.canvas-viewport');
    if (!group) {
      group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      group.setAttribute('class', 'canvas-viewport');
      this.svg.appendChild(group);
    }
    group.setAttribute('transform', `translate(${this.panX}, ${this.panY}) scale(${this.zoom})`);
  }

  // Convert mouse screen coordinates to SVG canvas space coordinates
  getSVGPoint(clientX, clientY) {
    const rect = this.svg.getBoundingClientRect();
    const x = (clientX - rect.left - this.panX) / this.zoom;
    const y = (clientY - rect.top - this.panY) / this.zoom;
    return { x, y };
  }

  initEvents() {
    // Mouse Wheel Zoom
    this.container.addEventListener('wheel', (e) => {
      e.preventDefault();
      const zoomDelta = e.deltaY < 0 ? 1.08 : 0.92;
      this.setZoom(this.zoom * zoomDelta);
    }, { passive: false });

    // Pointer Down (Mouse & Touch)
    this.container.addEventListener('pointerdown', (e) => {
      const portEl = e.target.closest('.connection-port');
      const controlHandleEl = e.target.closest('.line-control-handle');
      const nodeEl = e.target.closest('.diagram-node');
      const connEl = e.target.closest('.diagram-connector');

      // Click on connection port to start drawing connection
      if (portEl) {
        e.stopPropagation();
        this.connectStartNodeId = portEl.getAttribute('data-node-id');
        this.isConnecting = true;
        this.mouseCanvasPos = this.getSVGPoint(e.clientX, e.clientY);
        this.render();
        return;
      }

      // Click on Line Pull Control Handle (or line) to pull the line curve
      if (controlHandleEl || connEl) {
        const connId = (controlHandleEl || connEl).getAttribute('data-id');
        this.selectedConnectorId = connId;
        this.selectedNodeId = null;
        this.isDraggingControlPoint = true;
        this.draggedConnectorId = connId;
        this.onSelectNode(null);
        
        const pt = this.getSVGPoint(e.clientX, e.clientY);
        const conn = (this.data.connectors || []).find(c => c.id === connId);
        if (conn) {
          conn.controlX = pt.x;
          conn.controlY = pt.y;
          this.render();
          this.onDataChange(this.data);
        }
        return;
      }

      // Mode Connect active: Click Node A then Node B to link
      if (this.connectMode && nodeEl) {
        const nodeId = nodeEl.getAttribute('data-id');
        if (!this.connectStartNodeId) {
          this.connectStartNodeId = nodeId;
          this.selectedNodeId = nodeId;
          this.render();
        } else if (this.connectStartNodeId !== nodeId) {
          const label = prompt('Etiqueta de la conexión (opcional):', '') || '';
          this.addConnector(this.connectStartNodeId, nodeId, label);
          this.connectStartNodeId = null;
        }
        return;
      }

      if (nodeEl) {
        const nodeId = nodeEl.getAttribute('data-id');
        this.selectedNodeId = nodeId;
        this.selectedConnectorId = null;
        this.isDraggingNode = true;
        this.draggedNodeId = nodeId;
        this.dragStart = { x: e.clientX, y: e.clientY };
        this.onSelectNode(this.getNodeById(nodeId));
        this.render();
      } else {
        // Pan Canvas
        this.isPanning = true;
        this.dragStart = { x: e.clientX, y: e.clientY };
        this.selectedNodeId = null;
        this.selectedConnectorId = null;
        this.onSelectNode(null);
        this.render();
      }
    });

    // Pointer Move
    window.addEventListener('pointermove', (e) => {
      this.mouseCanvasPos = this.getSVGPoint(e.clientX, e.clientY);

      if (this.isConnecting && this.connectStartNodeId) {
        // Detect if hovering over a potential target node
        const targetNodeEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('.diagram-node');
        this.hoverTargetNodeId = targetNodeEl ? targetNodeEl.getAttribute('data-id') : null;
        this.render(); // Re-render to show live rubberband line following pointer
      } else if (this.isDraggingControlPoint && this.draggedConnectorId) {
        // Pull line toward mouse/touch position
        const conn = (this.data.connectors || []).find(c => c.id === this.draggedConnectorId);
        if (conn) {
          conn.controlX = this.mouseCanvasPos.x;
          conn.controlY = this.mouseCanvasPos.y;
          this.render();
          this.onDataChange(this.data);
        }
      } else if (this.isPanning) {
        const dx = e.clientX - this.dragStart.x;
        const dy = e.clientY - this.dragStart.y;
        this.panX += dx;
        this.panY += dy;
        this.dragStart = { x: e.clientX, y: e.clientY };
        this.updateTransform();
      } else if (this.isDraggingNode && this.draggedNodeId) {
        const dx = (e.clientX - this.dragStart.x) / this.zoom;
        const dy = (e.clientY - this.dragStart.y) / this.zoom;
        this.dragStart = { x: e.clientX, y: e.clientY };

        const node = this.getNodeById(this.draggedNodeId);
        if (node) {
          node.x = Math.round((node.x + dx) / 10) * 10;
          node.y = Math.round((node.y + dy) / 10) * 10;
          this.render();
          this.onDataChange(this.data);
        }
      }
    });

    // Pointer Up
    window.addEventListener('pointerup', (e) => {
      if (this.isConnecting) {
        const targetNodeEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('.diagram-node');
        if (targetNodeEl) {
          const targetId = targetNodeEl.getAttribute('data-id');
          if (targetId && targetId !== this.connectStartNodeId) {
            this.addConnector(this.connectStartNodeId, targetId);
          }
        }
        this.isConnecting = false;
        this.connectStartNodeId = null;
        this.hoverTargetNodeId = null;
        this.render();
      }

      this.isPanning = false;
      this.isDraggingNode = false;
      this.isDraggingControlPoint = false;
      this.draggedNodeId = null;
      this.draggedConnectorId = null;
    });

    // Double Click to Edit Text of Node or Connector
    this.container.addEventListener('dblclick', (e) => {
      const nodeEl = e.target.closest('.diagram-node');
      const connEl = e.target.closest('.diagram-connector');

      if (nodeEl) {
        const id = nodeEl.getAttribute('data-id');
        const node = this.getNodeById(id);
        if (node) {
          const newText = prompt('Editar texto del elemento:', node.text || node.title || '');
          if (newText !== null) {
            if (node.text !== undefined) node.text = newText;
            if (node.title !== undefined) node.title = newText;
            this.render();
            this.onDataChange(this.data);
          }
        }
      } else if (connEl) {
        const id = connEl.getAttribute('data-id');
        const conn = (this.data.connectors || []).find(c => c.id === id);
        if (conn) {
          const newLabel = prompt('Editar etiqueta de la línea de unión:', conn.label || '');
          if (newLabel !== null) {
            conn.label = newLabel;
            this.render();
            this.onDataChange(this.data);
          }
        }
      }
    });
  }

  getNodeById(id) {
    return (this.data.nodes || []).find(n => n.id === id);
  }

  addNode(node) {
    if (!this.data.nodes) this.data.nodes = [];
    node.id = node.id || 'node_' + Date.now();
    node.x = node.x || 220;
    node.y = node.y || 180;
    node.width = node.width || 150;
    node.height = node.height || 60;
    node.fill = node.fill || '#6366f1';
    node.stroke = node.stroke || '#4f46e5';
    this.data.nodes.push(node);
    this.selectedNodeId = node.id;
    this.render();
    this.onDataChange(this.data);
  }

  addConnector(fromId, toId, label = '') {
    if (!this.data.connectors) this.data.connectors = [];
    
    // Prevent duplicate connection
    const exists = this.data.connectors.some(c => c.from === fromId && c.to === toId);
    if (exists) return;

    const conn = {
      id: 'conn_' + Date.now(),
      from: fromId,
      to: toId,
      label: label
    };
    this.data.connectors.push(conn);
    this.render();
    this.onDataChange(this.data);
  }

  deleteSelected() {
    if (this.selectedNodeId) {
      this.data.nodes = (this.data.nodes || []).filter(n => n.id !== this.selectedNodeId);
      this.data.connectors = (this.data.connectors || []).filter(c => c.from !== this.selectedNodeId && c.to !== this.selectedNodeId);
      this.selectedNodeId = null;
      this.render();
      this.onDataChange(this.data);
    } else if (this.selectedConnectorId) {
      this.data.connectors = (this.data.connectors || []).filter(c => c.id !== this.selectedConnectorId);
      this.selectedConnectorId = null;
      this.render();
      this.onDataChange(this.data);
    }
  }

  render() {
    this.svg.innerHTML = `
      <defs>
        <marker id="arrowhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
        </marker>
        <marker id="arrowhead-selected" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6366f1" />
        </marker>
        <marker id="arrowhead-draft" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
        </marker>
      </defs>
      <g class="canvas-viewport" transform="translate(${this.panX}, ${this.panY}) scale(${this.zoom})">
        <g class="connectors-layer"></g>
        <g class="nodes-layer"></g>
      </g>
    `;

    const connectorsGroup = this.svg.querySelector('.connectors-layer');
    const nodesGroup = this.svg.querySelector('.nodes-layer');

    // Render Existing Connectors
    (this.data.connectors || []).forEach(conn => {
      const fromNode = this.getNodeById(conn.from);
      const toNode = this.getNodeById(conn.to);
      if (fromNode && toNode) {
        const isSel = conn.id === this.selectedConnectorId;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        
        const x1 = fromNode.x + fromNode.width / 2;
        const y1 = fromNode.y + fromNode.height / 2;
        const x2 = toNode.x + toNode.width / 2;
        const y2 = toNode.y + toNode.height / 2;

        const ctrlX = conn.controlX !== undefined ? conn.controlX : (x1 + x2) / 2;
        const ctrlY = conn.controlY !== undefined ? conn.controlY : (y1 + y2) / 2;

        const d = `M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${x2} ${y2}`;

        path.setAttribute('d', d);
        path.setAttribute('class', `diagram-connector ${isSel ? 'selected' : ''}`);
        path.setAttribute('data-id', conn.id);
        path.setAttribute('stroke', isSel ? '#6366f1' : '#14b8a6');
        path.setAttribute('stroke-width', isSel ? '4' : '2.5');
        path.setAttribute('fill', 'none');
        path.setAttribute('marker-end', isSel ? 'url(#arrowhead-selected)' : 'url(#arrowhead)');
        path.style.cursor = 'pointer';
        connectorsGroup.appendChild(path);

        if (isSel || conn.controlX !== undefined) {
          const handle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          handle.setAttribute('cx', ctrlX);
          handle.setAttribute('cy', ctrlY);
          handle.setAttribute('r', '7');
          handle.setAttribute('class', 'line-control-handle');
          handle.setAttribute('data-id', conn.id);
          handle.setAttribute('fill', '#f59e0b');
          handle.setAttribute('stroke', '#ffffff');
          handle.setAttribute('stroke-width', '2');
          handle.style.cursor = 'grab';
          connectorsGroup.appendChild(handle);
        }

        if (conn.label) {
          const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          text.setAttribute('x', ctrlX);
          text.setAttribute('y', ctrlY - 12);
          text.setAttribute('fill', '#ffffff');
          text.setAttribute('font-size', '12');
          text.setAttribute('font-weight', '700');
          text.setAttribute('text-anchor', 'middle');
          text.textContent = conn.label;
          connectorsGroup.appendChild(text);
        }
      }
    });

    // Render Live Drag Connection Line (Following Pointer in Real-Time)
    if (this.isConnecting && this.connectStartNodeId) {
      const startNode = this.getNodeById(this.connectStartNodeId);
      if (startNode) {
        const x1 = startNode.x + startNode.width / 2;
        const y1 = startNode.y + startNode.height / 2;
        const x2 = this.mouseCanvasPos.x;
        const y2 = this.mouseCanvasPos.y;

        const draftLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        draftLine.setAttribute('x1', x1);
        draftLine.setAttribute('y1', y1);
        draftLine.setAttribute('x2', x2);
        draftLine.setAttribute('y2', y2);
        draftLine.setAttribute('stroke', '#f59e0b');
        draftLine.setAttribute('stroke-width', '3.5');
        draftLine.setAttribute('stroke-dasharray', '6,4');
        draftLine.setAttribute('marker-end', 'url(#arrowhead-draft)');
        connectorsGroup.appendChild(draftLine);
      }
    }

    // Render Nodes (Connectable & Linkable elements)
    (this.data.nodes || []).forEach(node => {
      const isSel = node.id === this.selectedNodeId;
      const isConnectStart = node.id === this.connectStartNodeId;
      const isHoverTarget = node.id === this.hoverTargetNodeId && isConnectStart === false;

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', `diagram-node ${isSel ? 'selected' : ''}`);
      g.setAttribute('data-id', node.id);
      g.setAttribute('transform', `translate(${node.x}, ${node.y})`);

      let shape;
      const type = node.type || 'process';

      if (type === 'circle' || type === 'start' || type === 'end') {
        shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        shape.setAttribute('width', node.width);
        shape.setAttribute('height', node.height);
        shape.setAttribute('rx', node.height / 2);
      } else if (type === 'decision' || type === 'relationship') {
        shape = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        const w = node.width;
        const h = node.height;
        shape.setAttribute('points', `${w/2},0 ${w},${h/2} ${w/2},${h} 0,${h/2}`);
      } else if (type === 'attribute') {
        shape = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        shape.setAttribute('cx', node.width / 2);
        shape.setAttribute('cy', node.height / 2);
        shape.setAttribute('rx', node.width / 2);
        shape.setAttribute('ry', node.height / 2);
      } else {
        // Rectangle default
        shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        shape.setAttribute('width', node.width);
        shape.setAttribute('height', node.height);
        shape.setAttribute('rx', '8');
      }

      const strokeColor = isHoverTarget ? '#10b981' : (isConnectStart ? '#f59e0b' : (node.stroke || '#4f46e5'));
      const strokeWidth = (isHoverTarget || isConnectStart) ? '4' : '2.5';

      shape.setAttribute('fill', node.fill || '#6366f1');
      shape.setAttribute('stroke', strokeColor);
      shape.setAttribute('stroke-width', strokeWidth);
      if (isHoverTarget) {
        shape.setAttribute('filter', 'drop-shadow(0 0 12px #10b981)');
      }
      g.appendChild(shape);

      // Node Label Text
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', node.width / 2);
      text.setAttribute('y', node.height / 2 + 5);
      text.setAttribute('fill', '#ffffff');
      text.setAttribute('font-size', '13');
      text.setAttribute('font-weight', '700');
      text.setAttribute('text-anchor', 'middle');
      text.textContent = node.text || node.title || 'Elemento';
      g.appendChild(text);

      // Connection Ports (Top, Right, Bottom, Left) when selected or hovering
      if (isSel || this.connectMode) {
        const ports = [
          { cx: node.width / 2, cy: 0 },
          { cx: node.width, cy: node.height / 2 },
          { cx: node.width / 2, cy: node.height },
          { cx: 0, cy: node.height / 2 }
        ];

        ports.forEach(p => {
          const portCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          portCircle.setAttribute('cx', p.cx);
          portCircle.setAttribute('cy', p.cy);
          portCircle.setAttribute('r', '6');
          portCircle.setAttribute('class', 'connection-port');
          portCircle.setAttribute('data-node-id', node.id);
          portCircle.setAttribute('fill', '#14b8a6');
          portCircle.setAttribute('stroke', '#ffffff');
          portCircle.setAttribute('stroke-width', '2');
          g.appendChild(portCircle);
        });
      }

      nodesGroup.appendChild(g);
    });
  }
}
