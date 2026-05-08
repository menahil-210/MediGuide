export function getHealth(req, res) {
  res.json({
    success: true,
    service: 'MediGuide API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
}
