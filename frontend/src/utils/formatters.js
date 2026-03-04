export const formatCurrency = (value) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatShortDate = (date) => {
  return new Date(date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

export const getStockStatus = (stock, minStock) => {
  if (stock === 0) return { label: 'Sin stock', className: 'stock-critico' };
  if (stock < minStock) return { label: 'Stock bajo', className: 'stock-bajo' };
  return { label: 'Normal', className: 'stock-normal' };
};

export const getMovementIcon = (tipo) => {
  return tipo === 'entrada' ? '📥' : '📤';
};

export const getMovementColor = (tipo) => {
  return tipo === 'entrada' ? 'movement-entrada' : 'movement-salida';
};