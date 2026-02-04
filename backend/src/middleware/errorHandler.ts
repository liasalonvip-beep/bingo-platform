import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', error);

  // Prisma errors
  if (error.code === 'P2002') {
    return res.status(400).json({
      error: 'Ya existe un registro con esos datos'
    });
  }

  if (error.code === 'P2025') {
    return res.status(404).json({
      error: 'Registro no encontrado'
    });
  }

  // Validation errors
  if (error.isJoi) {
    return res.status(400).json({
      error: 'Datos inválidos',
      details: error.details.map((d: any) => d.message)
    });
  }

  // Default error
  res.status(error.status || 500).json({
    error: error.message || 'Error interno del servidor'
  });
};