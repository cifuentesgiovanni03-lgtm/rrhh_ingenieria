import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const NOMBRE_EMPRESA = 'RRHH Ingeniería';
const TITULO_SISTEMA = 'Sistema de Gestión de Nómina';

const formatearFecha = (fecha) => {
  if (!fecha) return '';
  const d = new Date(fecha);
  return d.toLocaleDateString('es-GT', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const formatearFechaHora = () => {
  const ahora = new Date();
  return ahora.toLocaleString('es-GT', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const exportarPDF = (datos, config) => {
  if (!datos || datos.length === 0) {
    alert('No hay datos para exportar');
    return;
  }

  const {
    titulo = 'Reporte',
    subtitulo = '',
    columnas,
    mapeo,
    nombreArchivo = 'reporte',
    horizontal = false,
    mostrarTotales = false,
    totales = {}
  } = config;

  const orientacion = horizontal ? 'landscape' : 'portrait';
  const doc = new jsPDF(orientacion, 'mm', 'a4');
  const anchoPagina = horizontal ? 297 : 210;
  const margenIzq = 14;
  const margenDer = 14;
  const anchoUtil = anchoPagina - margenIzq - margenDer;
  const fechaGeneracion = formatearFechaHora();

  let pageNum = 1;

  const encabezado = () => {
    const pageCount = doc.getNumberOfPages();

    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);

      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Generado: ${fechaGeneracion}`,
        margenIzq,
        286
      );
      doc.text(
        `Página ${i} de ${pageCount}`,
        anchoPagina - margenDer,
        286,
        { align: 'right' }
      );
    }
  };

  doc.setFontSize(18);
  doc.setTextColor(25, 64, 120);
  doc.text(NOMBRE_EMPRESA, margenIzq, 20);

  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(TITULO_SISTEMA, margenIzq, 26);

  doc.setDrawColor(25, 64, 120);
  doc.setLineWidth(0.8);
  doc.line(margenIzq, 29, anchoPagina - margenDer, 29);

  let startY = 38;

  doc.setFontSize(14);
  doc.setTextColor(50);
  doc.text(titulo, margenIzq, startY);
  startY += 6;

  if (subtitulo) {
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(subtitulo, margenIzq, startY);
    startY += 4;
  }

  const body = datos.map((item) =>
    columnas.map((col) => {
      const valor = mapeo[col] ? mapeo[col](item) : item[col];
      return valor !== null && valor !== undefined ? String(valor) : '';
    })
  );

  const head = [columnas.map((col) => col.toUpperCase())];

  autoTable(doc, {
    startY: startY + 3,
    head,
    body,
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      lineColor: [200, 200, 200],
      lineWidth: 0.3,
      textColor: [50, 50, 50],
      valign: 'middle'
    },
    headStyles: {
      fillColor: [25, 64, 120],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center',
      cellPadding: 3
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    },
    columnStyles: {},
    margin: { left: margenIzq, right: margenDer },
    didDrawPage: (data) => {
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Generado: ${fechaGeneracion}`,
        margenIzq,
        286
      );
      doc.text(
        `Página ${doc.getCurrentPageInfo().pageNumber} de {total}`,
        anchoPagina - margenDer,
        286,
        { align: 'right' }
      );
    }
  });

  encabezado();

  const finalY = doc.lastAutoTable.finalY || startY;

  if (mostrarTotales && Object.keys(totales).length > 0) {
    let totalY = finalY + 8;

    doc.setDrawColor(200, 200, 200);
    doc.line(margenIzq, totalY, anchoPagina - margenDer, totalY);
    totalY += 4;

    doc.setFontSize(9);
    doc.setTextColor(50);

    Object.entries(totales).forEach(([label, value]) => {
      doc.setFont('helvetica', 'bold');
      doc.text(`${label}:`, margenIzq, totalY);
      doc.setFont('helvetica', 'normal');
      doc.text(String(value), margenIzq + 50, totalY);
      totalY += 5;
    });
  }

  doc.save(`${nombreArchivo}.pdf`);
};

export const exportarPDFPlanillas = (datos) => {
  const totalDevengado = datos.reduce((s, p) => s + Number(p.salario_devengado || 0), 0);
  const totalIgss = datos.reduce((s, p) => s + Number(p.descuento_igss || 0), 0);
  const totalIsr = datos.reduce((s, p) => s + Number(p.descuento_isr || 0), 0);
  const totalNeto = datos.reduce((s, p) => s + Number(p.salario_neto || 0), 0);
  const totalHorasExtra = datos.reduce((s, p) => s + Number(p.horas_extras_monto || 0), 0);

  exportarPDF(datos, {
    titulo: 'Reporte de Planillas',
    subtitulo: `Total de registros: ${datos.length} — Generado el ${formatearFecha(new Date())}`,
    nombreArchivo: 'planillas',
    horizontal: true,
    mostrarTotales: true,
    totales: {
      'Total Devengado': `Q ${totalDevengado.toFixed(2)}`,
      'Total Horas Extra': `Q ${totalHorasExtra.toFixed(2)}`,
      'Total IGSS': `Q ${totalIgss.toFixed(2)}`,
      'Total ISR': `Q ${totalIsr.toFixed(2)}`,
      'Total Neto': `Q ${totalNeto.toFixed(2)}`
    },
    columnas: [
      'ID',
      'Fecha',
      'Tipo',
      'Colaborador',
      'Devengado',
      'Horas Extra',
      'Bonificación',
      'IGSS',
      'ISR',
      'Perm. S/Goce',
      'Ausencias',
      'Total Deduc.',
      'Neto'
    ],
    mapeo: {
      'ID': (p) => p.id_planilla,
      'Fecha': (p) => p.fecha_pago?.slice(0, 10) || '',
      'Tipo': (p) => p.tipo_nomina,
      'Colaborador': (p) => p.nombre,
      'Devengado': (p) => `Q ${Number(p.salario_devengado || 0).toFixed(2)}`,
      'Horas Extra': (p) => `Q ${Number(p.horas_extras_monto || 0).toFixed(2)}`,
      'Bonificación': (p) => `Q ${Number(p.bonificacion_incentivo || 0).toFixed(2)}`,
      'IGSS': (p) => `Q ${Number(p.descuento_igss || 0).toFixed(2)}`,
      'ISR': (p) => `Q ${Number(p.descuento_isr || 0).toFixed(2)}`,
      'Perm. S/Goce': (p) => `Q ${Number(p.descuento_permiso_sin_goce || 0).toFixed(2)}`,
      'Ausencias': (p) => `Q ${Number(p.otras_deducciones || 0).toFixed(2)}`,
      'Total Deduc.': (p) => `Q ${(
        Number(p.descuento_permiso_sin_goce || 0) +
        Number(p.otras_deducciones || 0) +
        Number(p.descuento_igss || 0) +
        Number(p.descuento_isr || 0)
      ).toFixed(2)}`,
      'Neto': (p) => `Q ${Number(p.salario_neto || 0).toFixed(2)}`
    }
  });
};

export const exportarPDFColaboradores = (datos) => {
  const activos = datos.filter((c) => c.estado === 'Activo').length;
  const inactivos = datos.filter((c) => c.estado === 'Inactivo').length;

  exportarPDF(datos, {
    titulo: 'Reporte de Colaboradores',
    subtitulo: `Total: ${datos.length} (Activos: ${activos}, Inactivos: ${inactivos}) — ${formatearFecha(new Date())}`,
    nombreArchivo: 'colaboradores',
    horizontal: true,
    mostrarTotales: true,
    totales: {
      'Total Colaboradores': datos.length,
      'Activos': activos,
      'Inactivos': inactivos
    },
    columnas: ['ID', 'Nombre', 'DPI', 'Cargo', 'Departamento', 'Salario Base', 'Fecha Ingreso', 'Estado'],
    mapeo: {
      'ID': (c) => c.id,
      'Nombre': (c) => c.nombre,
      'DPI': (c) => c.dpi,
      'Cargo': (c) => c.cargo,
      'Departamento': (c) => c.departamento,
      'Salario Base': (c) => `Q ${Number(c.salario_base || 0).toFixed(2)}`,
      'Fecha Ingreso': (c) => c.fecha_ingreso?.slice(0, 10) || '',
      'Estado': (c) => c.estado
    }
  });
};

export const exportarPDFProductividad = (datos) => {
  const totalHoras = datos.reduce((s, p) => s + Number(p.horas_extras || 0), 0);
  const totalAusencias = datos.reduce((s, p) => s + Number(p.dias_ausencia || 0), 0);

  exportarPDF(datos, {
    titulo: 'Reporte de Productividad',
    subtitulo: `Total de registros: ${datos.length} — ${formatearFecha(new Date())}`,
    nombreArchivo: 'productividad',
    mostrarTotales: true,
    totales: {
      'Total Horas Extra': totalHoras,
      'Total Días Ausencia': totalAusencias
    },
    columnas: ['ID', 'Colaborador', 'Mes/Año', 'Horas Extra', 'Días Ausencia'],
    mapeo: {
      'ID': (p) => p.id,
      'Colaborador': (p) => p.nombre,
      'Mes/Año': (p) => p.mes_anio,
      'Horas Extra': (p) => p.horas_extras,
      'Días Ausencia': (p) => p.dias_ausencia
    }
  });
};

export const exportarPDFPrestaciones = (datos) => {
  const totalMonto = datos.reduce((s, p) => s + Number(p.monto_calculado || 0), 0);

  exportarPDF(datos, {
    titulo: 'Reporte de Prestaciones Laborales',
    subtitulo: `Total de registros: ${datos.length} — ${formatearFecha(new Date())}`,
    nombreArchivo: 'prestaciones',
    mostrarTotales: true,
    totales: {
      'Total Monto': `Q ${totalMonto.toFixed(2)}`
    },
    columnas: ['ID', 'Colaborador', 'Tipo', 'Monto', 'Fecha Pago', 'Fecha Corte', 'Observación'],
    mapeo: {
      'ID': (p) => p.id,
      'Colaborador': (p) => p.nombre,
      'Tipo': (p) => p.tipo_prestacion,
      'Monto': (p) => `Q ${Number(p.monto_calculado || 0).toFixed(2)}`,
      'Fecha Pago': (p) => p.fecha_pago?.slice(0, 10) || '',
      'Fecha Corte': (p) => p.fecha_corte?.slice(0, 10) || '',
      'Observación': (p) => p.observacion || '-'
    }
  });
};

export const exportarPDFVacacionesPermisos = (saldos, movimientos, permisos) => {
  const nombreArchivo = `vacaciones_permisos_${new Date().toISOString().slice(0, 10)}`;

  if (saldos && saldos.length > 0) {
    const totalGanados = saldos.reduce((s, v) => s + Number(v.dias_ganados || 0), 0);
    const totalUsados = saldos.reduce((s, v) => s + Number(v.dias_usados || 0), 0);
    const totalDisponibles = saldos.reduce((s, v) => s + Number(v.dias_disponibles || 0), 0);

    exportarPDF(saldos, {
      titulo: 'Saldos de Vacaciones',
      subtitulo: `Total de colaboradores: ${saldos.length} — ${formatearFecha(new Date())}`,
      nombreArchivo,
      mostrarTotales: true,
      totales: {
        'Total Días Ganados': totalGanados,
        'Total Días Usados': totalUsados,
        'Total Días Disponibles': totalDisponibles
      },
      columnas: ['Colaborador', 'Días Ganados', 'Días Usados', 'Días Disponibles'],
      mapeo: {
        'Colaborador': (s) => s.nombre,
        'Días Ganados': (s) => s.dias_ganados,
        'Días Usados': (s) => s.dias_usados,
        'Días Disponibles': (s) => s.dias_disponibles
      }
    });
  }

  if (movimientos && movimientos.length > 0) {
    exportarPDF(movimientos, {
      titulo: 'Movimientos de Vacaciones',
      subtitulo: `Total de registros: ${movimientos.length} — ${formatearFecha(new Date())}`,
      nombreArchivo: `${nombreArchivo}_movimientos`,
      columnas: ['Colaborador', 'Tipo', 'Días', 'Fecha'],
      mapeo: {
        'Colaborador': (m) => m.nombre,
        'Tipo': (m) => m.tipo_movimiento,
        'Días': (m) => m.dias,
        'Fecha': (m) => m.fecha_movimiento?.slice(0, 10) || ''
      }
    });
  }

  if (permisos && permisos.length > 0) {
    const conGoce = permisos.filter((p) => p.tipo_permiso === 'Con goce').length;
    const sinGoce = permisos.filter((p) => p.tipo_permiso === 'Sin goce').length;

    exportarPDF(permisos, {
      titulo: 'Reporte de Permisos',
      subtitulo: `Total: ${permisos.length} (Con goce: ${conGoce}, Sin goce: ${sinGoce}) — ${formatearFecha(new Date())}`,
      nombreArchivo: `${nombreArchivo}_permisos`,
      mostrarTotales: true,
      totales: {
        'Total Permisos': permisos.length,
        'Con Goce': conGoce,
        'Sin Goce': sinGoce
      },
      columnas: ['Colaborador', 'Tipo', 'Inicio', 'Fin', 'Días'],
      mapeo: {
        'Colaborador': (p) => p.nombre,
        'Tipo': (p) => p.tipo_permiso,
        'Inicio': (p) => p.fecha_inicio?.slice(0, 10) || '',
        'Fin': (p) => p.fecha_fin?.slice(0, 10) || '',
        'Días': (p) => {
          if (!p.fecha_inicio || !p.fecha_fin) return 0;
          return Math.floor((new Date(p.fecha_fin) - new Date(p.fecha_inicio)) / 86400000) + 1;
        }
      }
    });
  }

  if ((!saldos || saldos.length === 0) && (!movimientos || movimientos.length === 0) && (!permisos || permisos.length === 0)) {
    alert('No hay datos para exportar');
  }
};
