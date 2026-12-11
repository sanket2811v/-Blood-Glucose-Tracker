import {
  createReading,
  deleteReading,
  getReadingById,
  getReadings,
  updateReading,
} from '../services/readingService.js';

export const createReadingHandler = async (req, res, next) => {
  try {
    const reading = await createReading(req.user.id, req.body);
    return res.status(201).json({
      success: true,
      message: 'Glucose reading saved successfully.',
      reading,
    });
  } catch (error) {
    return next(error);
  }
};

export const getReadingsHandler = async (req, res, next) => {
  try {
    const { date, startDate, endDate, slot } = req.query;
    const readings = await getReadings(req.user.id, {
      date,
      startDate,
      endDate,
      slot,
    });
    return res.status(200).json({
      success: true,
      count: readings.length,
      readings,
    });
  } catch (error) {
    return next(error);
  }
};

export const getReadingByIdHandler = async (req, res, next) => {
  try {
    const reading = await getReadingById(req.user.id, req.params.id);
    return res.status(200).json({
      success: true,
      reading,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateReadingHandler = async (req, res, next) => {
  try {
    const reading = await updateReading(req.user.id, req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Glucose reading updated successfully.',
      reading,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteReadingHandler = async (req, res, next) => {
  try {
    await deleteReading(req.user.id, req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Glucose reading deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
